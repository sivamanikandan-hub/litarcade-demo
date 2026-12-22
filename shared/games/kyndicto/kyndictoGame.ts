import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { isFiveLetterWord } from "../common/words.js";
import { evaluateGuess, MAX_ATTEMPTS, scoreFor, WORD_LENGTH } from "./rules.js";
import { chooseAnswer, type KyndictoAnswer } from "./words.js";

/** KYNdicto: guess the 5-letter word in 6 tries (live rules, see rules.ts). */
export interface KyndictoPuzzle {
  readonly answer: KyndictoAnswer;
}
export interface KyndictoState {
  readonly guesses: readonly string[];
}
export type KyndictoMove = { readonly type: "guess"; readonly word: string };

export const kyndicto: GameEngine<KyndictoPuzzle, KyndictoState, KyndictoMove> = {
  id: "kyndicto",
  name: "KYNdicto",
  timeLimitMs: null,

  createPuzzle: ({ random, usedPuzzles }) => ({
    answer: chooseAnswer(random, new Set(usedPuzzles.map((puzzle) => puzzle.answer.word))),
  }),

  newState: () => ({ guesses: [] }),

  moveSchema: z.strictObject({ type: z.literal("guess"), word: z.string().regex(/^[A-Za-z]{5}$/) }),

  applyMove(puzzle, state, move) {
    const word = move.word.toUpperCase();
    if (!isFiveLetterWord(word)) return refuse("not_a_word");
    const guesses = [...state.guesses, word];
    const ended = word === puzzle.answer.word || guesses.length >= MAX_ATTEMPTS;
    return accept({ guesses }, ended);
  },

  /**
   * Live order: solved first, then faster, then fewer tries. Between players who did not
   * solve it: more green letters in their best guess, then more yellow (Face-Off rule).
   */
  result(puzzle, state, durationUs) {
    const solved = state.guesses.includes(puzzle.answer.word);
    const tries = state.guesses.length;
    const best = bestGuess(state.guesses, puzzle.answer.word);
    return {
      score: scoreFor(solved, tries),
      solved,
      rankKey: solved ? [1, -durationUs, -tries, 0, 0] : [0, 0, 0, best.correct, best.present],
    };
  },

  view: (puzzle, state, ended) => ({
    wordLength: WORD_LENGTH,
    maxAttempts: MAX_ATTEMPTS,
    attempts: state.guesses.map((word) => ({ word, states: evaluateGuess(word, puzzle.answer.word) })),
    answer: ended ? puzzle.answer : null,
  }),
};

function bestGuess(guesses: readonly string[], answer: string) {
  let best = { correct: 0, present: 0 };
  for (const guess of guesses) {
    const states = evaluateGuess(guess, answer);
    const correct = states.filter((s) => s === "correct").length;
    const present = states.filter((s) => s === "present").length;
    if (correct > best.correct || (correct === best.correct && present > best.present)) best = { correct, present };
  }
  return best;
}
