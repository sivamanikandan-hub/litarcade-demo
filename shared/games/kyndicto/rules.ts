/**
 * KYNdicto rules, matching the live Lovable game (checked 15 Dec 2026):
 * guess a 5-letter word in 6 tries; each guess must be a dictionary word.
 */
export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

/** correct = right letter, right place. present = in the word, elsewhere. absent = not in the word (or no copies left). */
export type LetterState = "correct" | "present" | "absent";

/**
 * Colours one guess. Two passes so repeated letters are counted fairly:
 * first mark exact matches, then mark "present" only while unused copies remain.
 */
export function evaluateGuess(guess: string, answer: string): LetterState[] {
  const states: LetterState[] = Array.from({ length: WORD_LENGTH }, () => "absent");
  const unusedAnswerLetters = new Map<string, number>();

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === answer[i]) {
      states[i] = "correct";
    } else {
      const letter = answer[i] ?? "";
      unusedAnswerLetters.set(letter, (unusedAnswerLetters.get(letter) ?? 0) + 1);
    }
  }
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const letter = guess[i] ?? "";
    const left = unusedAnswerLetters.get(letter) ?? 0;
    if (states[i] !== "correct" && left > 0) {
      states[i] = "present";
      unusedAnswerLetters.set(letter, left - 1);
    }
  }
  return states;
}

/** Live scoring: a win scores 70 for 1 try, 10 fewer per extra try, never below 10. A loss scores 0. */
export function scoreFor(won: boolean, attemptsUsed: number): number {
  return won ? Math.max(10, 70 - (attemptsUsed - 1) * 10) : 0;
}
