import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { shuffled } from "../common/random.js";
import { layOutCrossword, type CrosswordLayout } from "./crosswordLayout.js";
import themes from "./themes.json" with { type: "json" };

/**
 * AcrossDown (live rules, CrosswordGame): a daily themed crossword of 9 words with clues.
 * A word counts once all its letters are right; each word found = 10 points.
 * Order: more words found, then faster, then fewer wrong checks.
 * The live "Reveal & End" is our Give up: the play ends as it stands and the answers show.
 *
 * themes.json: the live game's 493 playable themes (Lovable generate-daily-puzzles, 15 Dec
 * 2026; themes its layout engine can't place were already left out). Never repeated.
 * Future: live "Autocheck" (marks wrong letters as you type) needs a per-letter server check.
 */
const POINTS_PER_WORD = 10;

interface Theme {
  readonly title: string;
  readonly clues: readonly { readonly word: string; readonly clue: string }[];
}
const THEMES: readonly Theme[] = themes;

export interface AcrossDownPuzzle {
  readonly title: string;
  readonly layout: CrosswordLayout;
}
export interface AcrossDownState {
  readonly found: readonly string[];
  readonly wrongChecks: number;
}
export type AcrossDownMove = { readonly type: "word"; readonly clueId: string; readonly letters: string };

export const acrossDown: GameEngine<AcrossDownPuzzle, AcrossDownState, AcrossDownMove> = {
  id: "across_down",
  name: "AcrossDown",
  timeLimitMs: null,

  createPuzzle({ random, usedPuzzles }) {
    const used = new Set(usedPuzzles.map((p) => p.title));
    const fresh = THEMES.filter((t) => !used.has(t.title));
    for (const theme of shuffled(random, fresh.length > 0 ? fresh : THEMES)) {
      const layout = layOutCrossword(theme.clues);
      if (layout.clues.length === theme.clues.length) return { title: theme.title, layout };
    }
    throw new Error("AcrossDown: no theme could be laid out");
  },

  newState: () => ({ found: [], wrongChecks: 0 }),

  moveSchema: z.strictObject({
    type: z.literal("word"),
    clueId: z.string().regex(/^(across|down)-\d{1,2}$/),
    letters: z.string().regex(/^[A-Za-z]{2,15}$/),
  }),

  applyMove(puzzle, state, move) {
    const clue = puzzle.layout.clues.find((c) => c.id === move.clueId);
    if (clue === undefined || state.found.includes(clue.id)) return refuse("not_allowed");
    if (move.letters.length !== clue.length) return refuse("not_allowed");
    if (move.letters.toUpperCase() !== clue.answer) return accept({ ...state, wrongChecks: state.wrongChecks + 1 });
    const found = [...state.found, clue.id];
    return accept({ ...state, found }, found.length === puzzle.layout.clues.length);
  },

  result: (puzzle, state, durationUs) => ({
    score: state.found.length * POINTS_PER_WORD,
    solved: state.found.length === puzzle.layout.clues.length,
    rankKey: [state.found.length, -durationUs, -state.wrongChecks],
  }),

  view: (puzzle, state, ended) => ({
    title: puzzle.title,
    rows: puzzle.layout.rows,
    cols: puzzle.layout.cols,
    clues: puzzle.layout.clues.map((c) => ({
      id: c.id,
      number: c.number,
      direction: c.direction,
      row: c.row,
      col: c.col,
      length: c.length,
      clue: c.clue,
      // Only words the player found, or every word once the play has ended.
      answer: ended || state.found.includes(c.id) ? c.answer : null,
    })),
    wrongChecks: state.wrongChecks,
  }),
};
