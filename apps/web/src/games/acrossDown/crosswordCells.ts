/** Small pure helpers for the AcrossDown grid on the phone. */
export interface ClueCell {
  readonly id: string;
  readonly direction: "across" | "down";
  readonly row: number;
  readonly col: number;
  readonly length: number;
}

export const cellKey = (row: number, col: number) => `${row},${col}`;

/** The grid cells of one clue, in reading order. */
export function cellsOf(clue: ClueCell): string[] {
  return Array.from({ length: clue.length }, (_, i) =>
    clue.direction === "across" ? cellKey(clue.row, clue.col + i) : cellKey(clue.row + i, clue.col),
  );
}

/** The letters typed in a clue's cells, or null if any cell is still empty. */
export function lettersIn(clue: ClueCell, letters: ReadonlyMap<string, string>): string | null {
  let word = "";
  for (const key of cellsOf(clue)) {
    const letter = letters.get(key);
    if (letter === undefined || letter === "") return null;
    word += letter;
  }
  return word;
}
