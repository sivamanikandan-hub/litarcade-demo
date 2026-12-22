import curated from "./curated-words.json" with { type: "json" };
import everydayWordsText from "./everyday-words.txt";
import validGuessesText from "../kyndicto/valid-guesses.txt";

/**
 * Word lists shared by the word games. All bundled into the server; players never get a list.
 *
 * - everyday-words.txt: ENABLE words (public domain) that are also in the Hunspell en_US
 *   dictionary, so obscure Scrabble words (TAE, OUPH, QAT) are left out. Copied from the
 *   Face-Off repo (docs/dictionary.md there explains how it was built). Used by StackD.
 * - curated-words.json: short everyday words used to BUILD puzzles (answers, falling letters,
 *   Vowel Hunt words), so answers are always fair, common words.
 * - kyndicto/valid-guesses.txt: every 5-letter word a player may type in KYNdicto and dictoKYN.
 */
const EVERYDAY = new Set(everydayWordsText.split("\n").map((word) => word.trim().toUpperCase()).filter(Boolean));
const FIVE_LETTER = new Set(validGuessesText.split("\n").map((word) => word.trim().toUpperCase()).filter((w) => w.length === 5));

export const CURATED_SHORT_WORDS: readonly string[] = curated.short;
export const ONE_BY_ONE_WORDS: readonly string[] = curated.oneByOne;
export const VOWEL_HUNT_LONG_WORDS: readonly string[] = curated.vowelHuntLong;

for (const word of CURATED_SHORT_WORDS) EVERYDAY.add(word);

/** StackD: an everyday English word (curated words always count). Expects upper case. */
export function isEverydayWord(word: string): boolean {
  return EVERYDAY.has(word);
}

/** KYNdicto and dictoKYN: any allowed 5-letter guess. Expects upper case. */
export function isFiveLetterWord(word: string): boolean {
  return FIVE_LETTER.has(word);
}
