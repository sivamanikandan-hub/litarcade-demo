import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { evaluateGuess, type LetterState } from "../kyndicto/rules.js";
import { ANSWERS } from "../kyndicto/words.js";
import { MAX_HINTS } from "../common/hints.js";
import { pickOne, shuffled, type Random } from "../common/random.js";
import { isFiveLetterWord } from "../common/words.js";

/**
 * dictoKYN (Face-Off rules, used for solo too; spec Decide #4): KYNdicto in reverse.
 * The player sees the answer and 3 colour rows, and types a real word that would give
 * each row's colours. A real word with the wrong colours is an invalid entry.
 * Up to 2 hints, each shows one letter of an example word for a row.
 * Points: 80 shared across the rows; solving every row with no invalid entry adds the rest up to 100.
 */
const ROW_COUNT = 3;
/** A pattern that too many words fit is too easy. */
const MAX_WORDS_FITTING_A_ROW = 60;

export interface DictokynRow {
  readonly pattern: readonly LetterState[];
  /** A word that fits. Server only, used for hints. */
  readonly example: string;
}
export interface DictokynPuzzle {
  readonly answer: string;
  readonly rows: readonly DictokynRow[];
}
export interface DictokynState {
  /** The word that solved each row, or null. */
  readonly solvedWith: readonly (string | null)[];
  readonly tried: readonly string[];
  readonly invalidEntries: number;
  readonly run: number;
  readonly bestRun: number;
  /** Letter positions revealed by hints, per row. */
  readonly hintedPositions: readonly (readonly number[])[];
}
export type DictokynMove =
  | { readonly type: "row"; readonly row: number; readonly word: string }
  | { readonly type: "hint"; readonly row: number };

export const dictokyn: GameEngine<DictokynPuzzle, DictokynState, DictokynMove> = {
  id: "dictokyn",
  name: "dictoKYN",
  timeLimitMs: null,

  createPuzzle: ({ random, usedPuzzles }) => buildPuzzle(random, new Set(usedPuzzles.map((p) => p.answer))),

  newState: (puzzle) => ({
    solvedWith: puzzle.rows.map(() => null),
    tried: [],
    invalidEntries: 0,
    run: 0,
    bestRun: 0,
    hintedPositions: puzzle.rows.map(() => []),
  }),

  moveSchema: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("row"), row: z.number().int().min(0).max(ROW_COUNT - 1), word: z.string().regex(/^[A-Za-z]{5}$/) }),
    z.strictObject({ type: z.literal("hint"), row: z.number().int().min(0).max(ROW_COUNT - 1) }),
  ]),

  applyMove(puzzle, state, move) {
    const row = puzzle.rows[move.row];
    if (row === undefined || state.solvedWith[move.row] !== null) return refuse("not_allowed");

    if (move.type === "hint") {
      const used = state.hintedPositions.reduce((total, positions) => total + positions.length, 0);
      if (used >= MAX_HINTS) return refuse("no_hints_left");
      const shown = state.hintedPositions[move.row] ?? [];
      const position = [0, 1, 2, 3, 4].find((p) => !shown.includes(p));
      if (position === undefined) return refuse("not_allowed");
      const hintedPositions = state.hintedPositions.map((p, i) => (i === move.row ? [...p, position] : p));
      return accept({ ...state, hintedPositions });
    }

    const word = move.word.toUpperCase();
    if (!isFiveLetterWord(word)) return refuse("not_a_word"); // made-up words don't count against the player
    const key = `${move.row}:${word}`;
    if (state.tried.includes(key)) return refuse("already_used");

    if (samePattern(evaluateGuess(word, puzzle.answer), row.pattern)) {
      const solvedWith = state.solvedWith.map((w, i) => (i === move.row ? word : w));
      const run = state.run + 1;
      return accept({ ...state, solvedWith, run, bestRun: Math.max(state.bestRun, run) }, solvedWith.every((w) => w !== null));
    }
    return accept({ ...state, tried: [...state.tried, key], invalidEntries: state.invalidEntries + 1, run: 0 });
  },

  /** Order: solved every row, more rows solved, faster, fewer invalid entries, longer run of valid entries. */
  result(puzzle, state, durationUs) {
    const rowsSolved = state.solvedWith.filter((w) => w !== null).length;
    const solved = rowsSolved === puzzle.rows.length;
    const perRow = Math.floor(80 / puzzle.rows.length);
    const perfectBonus = solved && state.invalidEntries === 0 ? 100 - puzzle.rows.length * perRow : 0;
    return {
      score: rowsSolved * perRow + perfectBonus,
      solved,
      rankKey: [solved ? 1 : 0, rowsSolved, solved ? -durationUs : 0, -state.invalidEntries, state.bestRun],
    };
  },

  view: (puzzle, state, ended) => ({
    answer: puzzle.answer,
    rows: puzzle.rows.map((row, i) => ({
      pattern: row.pattern,
      solvedWith: state.solvedWith[i] ?? null,
      hints: (state.hintedPositions[i] ?? []).map((position) => ({ position, letter: row.example[position] })),
      example: ended ? row.example : null,
    })),
    invalidEntries: state.invalidEntries,
    hintsLeft: MAX_HINTS - state.hintedPositions.reduce((t, p) => t + p.length, 0),
  }),
};

function samePattern(a: readonly LetterState[], b: readonly LetterState[]): boolean {
  return a.length === b.length && a.every((state, i) => state === b[i]);
}

/**
 * Picks an answer, then 3 different colour rows: each has at least one coloured tile, is not
 * all green, and at most 60 curated words fit it (so it isn't too easy). Easiest row first.
 */
export function buildPuzzle(random: Random, usedAnswers: ReadonlySet<string>): DictokynPuzzle {
  const words = ANSWERS.map((a) => a.word);
  const fresh = words.filter((w) => !usedAnswers.has(w));
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const answer = pickOne(random, fresh.length > 0 ? fresh : words);
    const rows: (DictokynRow & { coloured: number })[] = [];
    const seen = new Set<string>();
    for (const candidate of shuffled(random, words)) {
      if (candidate === answer) continue;
      const pattern = evaluateGuess(candidate, answer);
      const coloured = pattern.filter((s) => s !== "absent").length;
      const key = pattern.join(",");
      if (coloured === 0 || pattern.every((s) => s === "correct") || seen.has(key)) continue;
      const fits = words.filter((w) => samePattern(evaluateGuess(w, answer), pattern)).length;
      if (fits > MAX_WORDS_FITTING_A_ROW) continue;
      seen.add(key);
      rows.push({ pattern, example: candidate, coloured });
      if (rows.length === ROW_COUNT) break;
    }
    if (rows.length === ROW_COUNT) {
      rows.sort((a, b) => a.coloured - b.coloured);
      return { answer, rows: rows.map(({ pattern, example }) => ({ pattern, example })) };
    }
  }
  throw new Error("dictoKYN: could not build a puzzle");
}
