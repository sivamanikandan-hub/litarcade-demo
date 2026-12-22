import type { GameId } from "../../../../shared/games/gameIds";

/**
 * What the phone shows about each daily game, in Home order. No screens here, so any part
 * of the app (results, Rank, Face-Off) can use it without importing every game.
 */
export interface GameInfo {
  readonly id: GameId;
  readonly name: string;
  /** One line under the name. */
  readonly line: string;
  /** Two or three words for small tiles (prototype). */
  readonly tag: string;
  /** The game's colour from the canvas (board 13), as a Tailwind class. Written out in full so Tailwind finds it. */
  readonly colourClass: string;
}

export const GAMES_INFO: readonly GameInfo[] = [
  { id: "kyndicto", name: "KYNdicto", line: "Guess the word in 6 tries", tag: "Guess the word", colourClass: "bg-game-kyndicto" },
  { id: "stackd", name: "StackD", line: "Make words from falling letters", tag: "Stack words", colourClass: "bg-game-stackd" },
  { id: "one_by_one", name: "One by One", line: "Open the hidden word letter by letter", tag: "Reveal a word", colourClass: "bg-game-one-by-one" },
  { id: "dictokyn", name: "dictoKYN", line: "Find words that fit the colours", tag: "Match patterns", colourClass: "bg-game-dictokyn" },
  { id: "vowel_hunt", name: "Vowel Hunt", line: "Tap every vowel in 30 seconds", tag: "Tap the vowels", colourClass: "bg-game-vowel-hunt" },
  { id: "tile_match", name: "Tile Match", line: "Find all 12 pairs", tag: "Find the pairs", colourClass: "bg-game-tile-match" },
  { id: "sudoku", name: "Sudoku", line: "Fill the 6 x 6 grid", tag: "6x6 numbers", colourClass: "bg-game-sudoku" },
  { id: "across_down", name: "AcrossDown", line: "Solve today's themed crossword", tag: "Mini crossword", colourClass: "bg-game-acrossdown" },
];

export function gameInfo(id: string): GameInfo | undefined {
  return GAMES_INFO.find((game) => game.id === id);
}

export const playPath = (id: GameId) => `/play/${id}`;
