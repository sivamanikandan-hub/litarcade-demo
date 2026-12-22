import answers from "./answers.json" with { type: "json" };
import { pickOne, type Random } from "../common/random.js";

/**
 * The 370 curated daily answers with their definitions, copied from the live
 * Lovable game (15 Dec 2026). DEMO: this list ships to the browser, so anyone can read it.
 * In the real app it stays on the server and the phone never gets it.
 */
export interface KyndictoAnswer {
  readonly word: string;
  readonly partOfSpeech: string;
  readonly definition: string;
}

export const ANSWERS: readonly KyndictoAnswer[] = answers;

/**
 * Picks a day's answer from those not used before (live rule: never repeat).
 * When every answer has been used, it starts over.
 */
export function chooseAnswer(random: Random, usedWords: ReadonlySet<string>): KyndictoAnswer {
  const unused = ANSWERS.filter((answer) => !usedWords.has(answer.word));
  return pickOne(random, unused.length > 0 ? unused : ANSWERS);
}
