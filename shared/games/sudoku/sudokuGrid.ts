import { shuffled, type Random } from "../common/random.js";

/**
 * 6 x 6 Sudoku grids: digits 1 to 6, boxes of 2 rows x 3 columns.
 * Cells are numbered 0 to 35, row by row. 0 means empty. Ported from the Face-Off repo.
 */
export const SIZE = 6;
export const CELLS = SIZE * SIZE;
/** Clues left on the board: fewer is harder. */
const CLUES = 14;

export function canPlace(grid: readonly number[], cell: number, digit: number): boolean {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  for (let i = 0; i < SIZE; i += 1) {
    if (grid[row * SIZE + i] === digit || grid[i * SIZE + col] === digit) return false;
  }
  const boxRow = Math.floor(row / 2) * 2;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 3; c += 1) if (grid[(boxRow + r) * SIZE + boxCol + c] === digit) return false;
  }
  return true;
}

/** Counts solutions, stopping at `limit`. Used to keep exactly one solution. */
export function countSolutions(grid: number[], limit: number): number {
  const cell = grid.indexOf(0);
  if (cell < 0) return 1;
  let found = 0;
  for (let digit = 1; digit <= SIZE; digit += 1) {
    if (!canPlace(grid, cell, digit)) continue;
    grid[cell] = digit;
    found += countSolutions(grid, limit - found);
    grid[cell] = 0;
    if (found >= limit) break;
  }
  return found;
}

/** A full valid grid (shuffled pattern), then clues removed while the answer stays unique. */
export function makeSudoku(random: Random): { solution: number[]; givens: number[] } {
  const digits = shuffled(random, [1, 2, 3, 4, 5, 6]);
  const rows = shuffled(random, [0, 1, 2]).flatMap((band) => shuffled(random, [0, 1]).map((r) => band * 2 + r));
  const cols = shuffled(random, [0, 1]).flatMap((stack) => shuffled(random, [0, 1, 2]).map((c) => stack * 3 + c));
  const solution: number[] = [];
  for (const r of rows) {
    for (const c of cols) solution.push(digits[(3 * (r % 2) + Math.floor(r / 2) + c) % SIZE] ?? 0);
  }
  const givens = solution.slice();
  let left = CELLS;
  for (const cell of shuffled(random, [...Array(CELLS).keys()])) {
    if (left <= CLUES) break;
    const keep = givens[cell] ?? 0;
    givens[cell] = 0;
    if (countSolutions(givens.slice(), 2) === 1) left -= 1;
    else givens[cell] = keep;
  }
  return { solution, givens };
}
