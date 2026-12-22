import { z } from "zod";
import { accept, refuse, type GameEngine } from "../engine.js";
import { MAX_HINTS } from "../common/hints.js";
import { CELLS, makeSudoku } from "./sudokuGrid.js";

/**
 * Sudoku 6 x 6 (Face-Off rules, used for solo too; spec Decide #4).
 * A wrong digit is a mistake, even if erased later. Up to 2 hints, each fills one cell.
 * Score: a finished grid gets 100 minus 10 per mistake, never below 50.
 * An unfinished grid gets up to 40, for the share of empty cells filled correctly (hinted cells don't count).
 * Notes and undo stay on the phone; only digits, erases and hints reach the server.
 */
export interface SudokuPuzzle {
  readonly solution: readonly number[];
  readonly givens: readonly number[];
}
export interface SudokuState {
  readonly values: readonly number[];
  readonly hinted: readonly number[];
  readonly mistakes: number;
  readonly run: number;
  readonly bestRun: number;
}
export type SudokuMove =
  | { readonly type: "enter"; readonly cell: number; readonly digit: number }
  | { readonly type: "erase"; readonly cell: number }
  | { readonly type: "hint"; readonly cell: number };

const cellSchema = z.number().int().min(0).max(CELLS - 1);

export const sudoku: GameEngine<SudokuPuzzle, SudokuState, SudokuMove> = {
  id: "sudoku",
  name: "Sudoku",
  timeLimitMs: null,

  createPuzzle: ({ random }) => makeSudoku(random),

  newState: (puzzle) => ({ values: puzzle.givens.slice(), hinted: [], mistakes: 0, run: 0, bestRun: 0 }),

  moveSchema: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("enter"), cell: cellSchema, digit: z.number().int().min(1).max(6) }),
    z.strictObject({ type: z.literal("erase"), cell: cellSchema }),
    z.strictObject({ type: z.literal("hint"), cell: cellSchema }),
  ]),

  applyMove(puzzle, state, move) {
    if (puzzle.givens[move.cell] !== 0 || state.hinted.includes(move.cell)) return refuse("not_allowed");

    if (move.type === "erase") return accept({ ...state, values: withCell(state.values, move.cell, 0) });

    if (move.type === "hint") {
      if (state.hinted.length >= MAX_HINTS) return refuse("no_hints_left");
      const values = withCell(state.values, move.cell, puzzle.solution[move.cell] ?? 0);
      const next = { ...state, values, hinted: [...state.hinted, move.cell] };
      return accept(next, isSolved(puzzle, next));
    }

    if (state.values[move.cell] === move.digit) return refuse("already_used");
    const values = withCell(state.values, move.cell, move.digit);
    if (move.digit !== puzzle.solution[move.cell]) return accept({ ...state, values, mistakes: state.mistakes + 1, run: 0 });
    const run = state.run + 1;
    const next = { ...state, values, run, bestRun: Math.max(state.bestRun, run) };
    return accept(next, isSolved(puzzle, next));
  },

  /** Order: finished, more correct cells, faster, fewer mistakes, longer run of correct entries, fewer hints. */
  result(puzzle, state, durationUs) {
    const solved = isSolved(puzzle, state);
    const blanks = puzzle.givens.filter((v) => v === 0).length;
    const correct = state.values.filter((v, i) => puzzle.givens[i] === 0 && !state.hinted.includes(i) && v === puzzle.solution[i]).length;
    const score = solved ? Math.max(50, 100 - 10 * state.mistakes) : Math.round((40 * correct) / Math.max(1, blanks));
    return {
      score,
      solved,
      rankKey: [solved ? 1 : 0, solved ? CELLS : correct, solved ? -durationUs : 0, -state.mistakes, state.bestRun, -state.hinted.length],
    };
  },

  view: (puzzle, state, ended) => ({
    givens: puzzle.givens,
    values: state.values,
    hinted: state.hinted,
    // Which entered cells are wrong: the live game shows a mistake at once, so this gives nothing extra away.
    wrongCells: state.values.flatMap((v, i) => (v !== 0 && v !== puzzle.solution[i] ? [i] : [])),
    mistakes: state.mistakes,
    hintsLeft: MAX_HINTS - state.hinted.length,
    solution: ended ? puzzle.solution : null,
  }),
};

function withCell(values: readonly number[], cell: number, digit: number): number[] {
  return values.map((v, i) => (i === cell ? digit : v));
}

function isSolved(puzzle: SudokuPuzzle, state: SudokuState): boolean {
  return state.values.every((v, i) => v === puzzle.solution[i]);
}
