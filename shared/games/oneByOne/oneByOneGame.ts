import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { MAX_HINTS } from "../common/hints.js";
import { pickOne } from "../common/random.js";
import { ONE_BY_ONE_WORDS } from "../common/words.js";

/**
 * One by One (Face-Off rules, used for solo too; spec Decide #4): guess the hidden 5 or 6
 * letter word one letter at a time.
 * Tries: 5 for the first right letter, then 4, 3, 2, 2. Unused tries carry over.
 * Running out of tries ends the game. Up to 2 hints, each opens one letter (scores 0).
 * Points: each box opened by the player = 60 / length (rounded down); -5 per wrong letter;
 * completing the word adds the rest up to 100. Never below 0.
 */
const TRIES_LADDER = [5, 4, 3, 2, 2];
const WRONG_LETTER_PENALTY = 5;

export interface OneByOnePuzzle {
  readonly word: string;
}

export interface OneByOneState {
  readonly guessed: readonly string[];
  /** Letters the player found (not by hint). */
  readonly found: readonly string[];
  readonly hinted: readonly string[];
  readonly wrong: number;
  readonly triesLeft: number;
  /** Right letters before the first wrong one (tie-break). */
  readonly rightBeforeFirstWrong: number;
}

export type OneByOneMove = { readonly type: "letter"; readonly letter: string } | { readonly type: "hint" };

export const oneByOne: GameEngine<OneByOnePuzzle, OneByOneState, OneByOneMove> = {
  id: "one_by_one",
  name: "One by One",
  timeLimitMs: null,

  createPuzzle({ random, usedPuzzles }) {
    const used = new Set(usedPuzzles.map((puzzle) => puzzle.word));
    const fresh = ONE_BY_ONE_WORDS.filter((word) => !used.has(word));
    return { word: pickOne(random, fresh.length > 0 ? fresh : ONE_BY_ONE_WORDS) };
  },

  newState: () => ({ guessed: [], found: [], hinted: [], wrong: 0, triesLeft: TRIES_LADDER[0] ?? 5, rightBeforeFirstWrong: 0 }),

  moveSchema: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("letter"), letter: z.string().regex(/^[A-Za-z]$/) }),
    z.strictObject({ type: z.literal("hint") }),
  ]),

  applyMove(puzzle, state, move) {
    if (move.type === "hint") {
      if (state.hinted.length >= MAX_HINTS) return refuse("no_hints_left");
      const letter = [...puzzle.word].find((l) => !isOpen(state, l));
      if (letter === undefined) return refuse("not_allowed");
      const next = { ...state, hinted: [...state.hinted, letter], guessed: [...state.guessed, letter] };
      return accept(next, isComplete(puzzle, next));
    }

    const letter = move.letter.toUpperCase();
    if (state.guessed.includes(letter)) return refuse("already_used");
    const guessed = [...state.guessed, letter];

    if (puzzle.word.includes(letter)) {
      const found = [...state.found, letter];
      const carried = Math.max(0, state.triesLeft - 1); // the right letter uses one try
      const next = {
        ...state,
        guessed,
        found,
        triesLeft: (TRIES_LADDER[Math.min(found.length, TRIES_LADDER.length - 1)] ?? 2) + carried,
        rightBeforeFirstWrong: state.wrong === 0 ? state.rightBeforeFirstWrong + 1 : state.rightBeforeFirstWrong,
      };
      return accept(next, isComplete(puzzle, next));
    }
    const next = { ...state, guessed, wrong: state.wrong + 1, triesLeft: state.triesLeft - 1 };
    return accept(next, next.triesLeft <= 0);
  },

  /** Order: completed, used no hint, fewer wrong letters, faster, more right letters before a wrong one, more boxes open. */
  result(puzzle, state, durationUs) {
    const solved = isComplete(puzzle, state);
    const perBox = Math.floor(60 / puzzle.word.length);
    const boxesFound = [...puzzle.word].filter((l) => state.found.includes(l)).length;
    const finishBonus = solved ? 100 - puzzle.word.length * perBox : 0;
    const score = Math.max(0, boxesFound * perBox - WRONG_LETTER_PENALTY * state.wrong + finishBonus);
    const boxesOpen = [...puzzle.word].filter((l) => isOpen(state, l)).length;
    return {
      score,
      solved,
      rankKey: [solved ? 1 : 0, state.hinted.length === 0 ? 1 : 0, -state.wrong, solved ? -durationUs : 0, state.rightBeforeFirstWrong, boxesOpen],
    };
  },

  view: (puzzle, state, ended) => ({
    length: puzzle.word.length,
    boxes: [...puzzle.word].map((letter) => (ended || isOpen(state, letter) ? letter : null)),
    guessed: state.guessed,
    wrong: state.wrong,
    triesLeft: state.triesLeft,
    hintsLeft: MAX_HINTS - state.hinted.length,
  }),
};

function isOpen(state: OneByOneState, letter: string): boolean {
  return state.found.includes(letter) || state.hinted.includes(letter);
}

function isComplete(puzzle: OneByOnePuzzle, state: OneByOneState): boolean {
  return [...puzzle.word].every((letter) => isOpen(state, letter));
}
