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
  /** The one-line rule above the board while playing (design S2, small caps). */
  /** The small line under the friends strip; StackD and Tile Match have none in the design. */
  readonly caption?: string;
  /** The same colour as a ring (the pulse round the next game on Home). */
  readonly ringClass: string;
}

export const GAMES_INFO: readonly GameInfo[] = [
  { id: "kyndicto", caption: "Guess the 5-letter word · 6 tries", name: "KYNdicto", line: "Guess the word in 6 tries", tag: "Guess the word", colourClass: "bg-game-kyndicto", ringClass: "ring-game-kyndicto" },
  { id: "stackd", name: "StackD", line: "Make words from falling letters", tag: "Stack words", colourClass: "bg-game-stackd", ringClass: "ring-game-stackd" },
  { id: "one_by_one", caption: "Guess the hidden word · one letter at a time", name: "One by One", line: "Open the hidden word letter by letter", tag: "Reveal a word", colourClass: "bg-game-one-by-one", ringClass: "ring-game-one-by-one" },
  { id: "dictokyn", caption: "Find a word for each row", name: "dictoKYN", line: "Find words that fit the colours", tag: "Match patterns", colourClass: "bg-game-dictokyn", ringClass: "ring-game-dictokyn" },
  { id: "vowel_hunt", caption: "Tap every vowel · A E I O U", name: "Vowel Hunt", line: "Tap every vowel in 30 seconds", tag: "Tap the vowels", colourClass: "bg-game-vowel-hunt", ringClass: "ring-game-vowel-hunt" },
  { id: "tile_match", name: "Tile Match", line: "Find all 12 pairs", tag: "Find the pairs", colourClass: "bg-game-tile-match", ringClass: "ring-game-tile-match" },
  { id: "sudoku", caption: "Fill 1-6 · once per row, column and box", name: "Sudoku", line: "Fill the 6 x 6 grid", tag: "6x6 numbers", colourClass: "bg-game-sudoku", ringClass: "ring-game-sudoku" },
  { id: "across_down", caption: "Fill every across and down clue", name: "AcrossDown", line: "Solve today's themed crossword", tag: "Mini crossword", colourClass: "bg-game-acrossdown", ringClass: "ring-game-acrossdown" },
];

export function gameInfo(id: string): GameInfo | undefined {
  return GAMES_INFO.find((game) => game.id === id);
}

export const playPath = (id: GameId) => `/play/${id}`;
