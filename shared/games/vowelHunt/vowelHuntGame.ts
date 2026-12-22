import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { pickOne } from "../common/random.js";
import { CURATED_SHORT_WORDS, VOWEL_HUNT_LONG_WORDS } from "../common/words.js";

/**
 * Vowel Hunt (live rules, VowelHuntGame): 30 seconds. One word at a time; tap every vowel
 * (A E I O U) and the next word appears. Tapping a consonant is a strike; 3 strikes end the game.
 * Points: 10 per vowel, +20 for each word cleared.
 *
 * The phone sends the taps for the current word in one batch (fewer requests during a
 * 30-second game). The server re-checks every tap and the time limit.
 */
export const VOWEL_HUNT_TIME_LIMIT_MS = 30_000;
export const MAX_STRIKES = 3;
const POINTS_PER_VOWEL = 10;
const WORD_CLEARED_BONUS = 20;
/** More words than anyone can clear in 30 seconds. */
const WORDS_PER_DAY = 120;
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export interface VowelHuntPuzzle {
  readonly words: readonly string[];
}
export interface VowelHuntState {
  /** Index of the word on screen. */
  readonly wordIndex: number;
  /** Letter positions already tapped in that word. */
  readonly tapped: readonly number[];
  readonly vowelsFound: number;
  readonly wordsCleared: number;
  readonly strikes: number;
  /** When the last vowel was found (microseconds after start), for ties. */
  readonly lastPointUs: number;
}
export type VowelHuntMove = { readonly type: "taps"; readonly wordIndex: number; readonly taps: readonly number[] };

export function isVowel(letter: string | undefined): boolean {
  return letter !== undefined && VOWELS.has(letter);
}

export const vowelHunt: GameEngine<VowelHuntPuzzle, VowelHuntState, VowelHuntMove> = {
  id: "vowel_hunt",
  name: "Vowel Hunt",
  timeLimitMs: VOWEL_HUNT_TIME_LIMIT_MS,

  createPuzzle({ random }) {
    const pool = [...CURATED_SHORT_WORDS, ...VOWEL_HUNT_LONG_WORDS].filter((w) => [...w].some(isVowel));
    const words: string[] = [];
    while (words.length < WORDS_PER_DAY) {
      const word = pickOne(random, pool);
      if (word !== words[words.length - 1]) words.push(word);
    }
    return { words };
  },

  newState: () => ({ wordIndex: 0, tapped: [], vowelsFound: 0, wordsCleared: 0, strikes: 0, lastPointUs: 0 }),

  moveSchema: z.strictObject({
    type: z.literal("taps"),
    wordIndex: z.number().int().min(0),
    taps: z.array(z.number().int().min(0).max(15)).min(1).max(16),
  }),

  applyMove(puzzle, state, move, elapsedUs) {
    if (move.wordIndex !== state.wordIndex) return refuse("not_allowed");
    let next = state;
    for (const position of move.taps) {
      const word = puzzle.words[next.wordIndex];
      if (word === undefined || position >= word.length) return refuse("not_allowed");
      if (next.tapped.includes(position)) continue; // a double tap changes nothing
      next = tap(next, word, position, elapsedUs);
      if (next.strikes >= MAX_STRIKES) return accept(next, true);
      if (next.wordIndex !== move.wordIndex) break; // word cleared: later taps were for an old word
    }
    return accept(next, next.wordIndex >= puzzle.words.length);
  },

  /** Order: higher score, then fewer strikes, then who reached their score first. */
  result: (_puzzle, state) => ({
    score: state.vowelsFound * POINTS_PER_VOWEL + state.wordsCleared * WORD_CLEARED_BONUS,
    solved: state.wordsCleared > 0,
    rankKey: [state.vowelsFound * POINTS_PER_VOWEL + state.wordsCleared * WORD_CLEARED_BONUS, -state.strikes, -state.lastPointUs],
  }),

  view: (puzzle, state) => ({
    words: puzzle.words, // shown one at a time; vowels are not a secret
    wordIndex: state.wordIndex,
    tapped: state.tapped,
    strikes: state.strikes,
    maxStrikes: MAX_STRIKES,
    wordsCleared: state.wordsCleared,
    score: state.vowelsFound * POINTS_PER_VOWEL + state.wordsCleared * WORD_CLEARED_BONUS,
  }),
};

function tap(state: VowelHuntState, word: string, position: number, elapsedUs: number): VowelHuntState {
  if (!isVowel(word[position])) return { ...state, tapped: [...state.tapped, position], strikes: state.strikes + 1 };
  const tapped = [...state.tapped, position];
  const vowelsLeft = [...word].some((letter, i) => isVowel(letter) && !tapped.includes(i));
  const found = { ...state, vowelsFound: state.vowelsFound + 1, lastPointUs: elapsedUs };
  if (vowelsLeft) return { ...found, tapped };
  return { ...found, tapped: [], wordIndex: state.wordIndex + 1, wordsCleared: state.wordsCleared + 1 };
}
