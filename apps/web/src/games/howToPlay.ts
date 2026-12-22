/**
 * "How to play" for each game (prototype S1), shown before a player's first game and from the
 * ? button. Matches the rules in shared/games/. Short: three steps and one line on ranking.
 */
export interface HowToPlay {
  readonly steps: readonly { readonly mark: string; readonly text: string }[];
  readonly note: string;
}

export const HOW_TO_PLAY: Readonly<Record<string, HowToPlay>> = {
  kyndicto: {
    steps: [
      { mark: "A", text: "Green: right letter, right spot" },
      { mark: "T", text: "Amber: in the word, wrong spot" },
      { mark: "S", text: "Grey: not in the word" },
    ],
    note: "Guess today's 5-letter word in 6 tries. Fewer guesses and a faster time move you up the board.",
  },
  stackd: {
    steps: [
      { mark: "1", text: "Letters fall onto the board every second" },
      { mark: "2", text: "Tap letters to make a word, then Submit word" },
      { mark: "3", text: "Longer words and combos score more" },
    ],
    note: "60 seconds. Everyday words only; a repeated word counts as wrong.",
  },
  one_by_one: {
    steps: [
      { mark: "1", text: "Guess the hidden word one letter at a time" },
      { mark: "2", text: "Spare tries carry to the next word" },
      { mark: "3", text: "Two hints if you get stuck" },
    ],
    note: "Three words. Fewer wrong letters and a faster time score more.",
  },
  dictokyn: {
    steps: [
      { mark: "1", text: "Each row shows a colour pattern" },
      { mark: "2", text: "Type a real word that makes that pattern" },
      { mark: "3", text: "Two hints if you get stuck" },
    ],
    note: "Three rows. A perfect run scores 100.",
  },
  vowel_hunt: {
    steps: [
      { mark: "A", text: "Tap every vowel in the word" },
      { mark: "E", text: "A wrong tap is a strike; 3 strikes end it" },
      { mark: "I", text: "Finish a word for a bonus" },
    ],
    note: "30 seconds. 10 points a vowel, 20 more for each word.",
  },
  tile_match: {
    steps: [
      { mark: "1", text: "Flip two tiles" },
      { mark: "2", text: "A matching pair stays open" },
      { mark: "3", text: "Find all 12 pairs" },
    ],
    note: "Fewer moves score more. Then the faster time wins.",
  },
  sudoku: {
    steps: [
      { mark: "1", text: "Fill the 6 x 6 grid with 1 to 6" },
      { mark: "2", text: "No repeats in a row, column or box" },
      { mark: "3", text: "Two hints if you get stuck" },
    ],
    note: "Fewer mistakes score more. Then the faster time wins.",
  },
  across_down: {
    steps: [
      { mark: "1", text: "Today's mini crossword has a theme" },
      { mark: "2", text: "Tap a square and type the answer" },
      { mark: "3", text: "Each word you find scores 10" },
    ],
    note: "More words first, then the faster time.",
  },
};
