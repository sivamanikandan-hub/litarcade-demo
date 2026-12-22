import { z } from "zod";
import {
  dropDueLetters,
  emptyStackdBoard,
  lettersDue,
  lettersFor,
  removeTiles,
  type StackdBoard,
} from "../stackdBoard.js";
import { accept, refuse, type GameEngine } from "../engine.js";
import { pickOne, shuffled } from "../common/random.js";
import { CURATED_SHORT_WORDS, isEverydayWord } from "../common/words.js";

/**
 * StackD (live rules, LetterFallGame): make words from falling letters in 60 seconds.
 * Word points: 3 letters 10, 4 = 25, 5 = 50, 6 = 80, 7 = 120, then +50 per extra letter.
 * Combo: each valid word in a row adds +3 more, up to +15. A wrong word resets the combo.
 * Proposed (from Face-Off): only everyday words count, and a repeated word counts as wrong.
 */
export const STACKD_TIME_LIMIT_MS = 60_000;
const MAX_WORD_LETTERS = 8;
/** Enough letters for 60 s with room to spare: 15 at the start + 60 more. */
const FEED_LETTERS = 90;

export interface StackdPuzzle {
  /** Letters in the order they fall. Built from shuffled common words, so words are always possible. */
  readonly feed: readonly string[];
  /** Fixed number that decides which of several equally short columns a letter lands in. */
  readonly salt: number;
}

export interface StackdState {
  readonly board: StackdBoard;
  readonly words: readonly string[];
  readonly wrongWords: number;
  readonly combo: number;
  readonly score: number;
  /** When the last valid word was made (microseconds after start), for ties. */
  readonly lastWordUs: number;
}

export type StackdMove = { readonly type: "word"; readonly tileIds: readonly number[] };

export function wordPoints(length: number): number {
  const table: Record<number, number> = { 3: 10, 4: 25, 5: 50, 6: 80, 7: 120 };
  return table[length] ?? (length > 7 ? 120 + (length - 7) * 50 : 0);
}

export function comboBonus(wordsInARow: number): number {
  return Math.min(wordsInARow - 1, 5) * 3;
}

export const stackd: GameEngine<StackdPuzzle, StackdState, StackdMove> = {
  id: "stackd",
  name: "StackD",
  timeLimitMs: STACKD_TIME_LIMIT_MS,

  createPuzzle({ random }) {
    const sources = CURATED_SHORT_WORDS.filter((word) => word.length >= 4 && word.length <= 6);
    const feed: string[] = [];
    while (feed.length < FEED_LETTERS) feed.push(...shuffled(random, [...pickOne(random, sources)]));
    return { feed: feed.slice(0, FEED_LETTERS), salt: Math.floor(random() * 2 ** 31) };
  },

  newState: (puzzle) => ({
    board: dropDueLetters(emptyStackdBoard(), puzzle.feed, puzzle.salt, 0),
    words: [],
    wrongWords: 0,
    combo: 0,
    score: 0,
    lastWordUs: 0,
  }),

  moveSchema: z.strictObject({
    type: z.literal("word"),
    tileIds: z.array(z.number().int().min(0).max(FEED_LETTERS)).min(1).max(MAX_WORD_LETTERS),
  }),

  applyMove(puzzle, state, move, elapsedUs) {
    const board = dropDueLetters(state.board, puzzle.feed, puzzle.salt, elapsedUs / 1000);
    if (new Set(move.tileIds).size !== move.tileIds.length) return refuse("not_allowed");
    const word = lettersFor(board, move.tileIds);
    if (word === null) return refuse("not_allowed");
    if (word.length < 3) return refuse("too_short");

    if (!isEverydayWord(word) || state.words.includes(word)) {
      return accept({ ...state, board, wrongWords: state.wrongWords + 1, combo: 0 });
    }
    const combo = state.combo + 1;
    const afterWord = removeTiles(board, new Set(move.tileIds));
    return accept({
      board: dropDueLetters(afterWord, puzzle.feed, puzzle.salt, elapsedUs / 1000), // waiting letters fall in
      words: [...state.words, word],
      wrongWords: state.wrongWords,
      combo,
      score: state.score + wordPoints(word.length) + comboBonus(combo),
      lastWordUs: elapsedUs,
    });
  },

  /** Order: higher score, then fewer wrong words, then who reached their score first. */
  result: (_puzzle, state) => ({
    score: state.score,
    solved: state.words.length > 0,
    rankKey: [state.score, -state.wrongWords, -state.lastWordUs],
  }),

  view: (puzzle, state) => ({
    board: state.board,
    // Letters due within the time limit. Any word counts, so knowing the next letters gives nothing away.
    feed: puzzle.feed.slice(0, lettersDue(STACKD_TIME_LIMIT_MS)),
    salt: puzzle.salt,
    words: state.words,
    wrongWords: state.wrongWords,
    combo: state.combo,
    score: state.score,
  }),
};
