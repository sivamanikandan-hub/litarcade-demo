import { useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";

/** Sudoku's part of the play view (server/games/sudoku/sudokuGame.ts `view`). */
const boardSchema = z.object({
  givens: z.array(z.number()),
  values: z.array(z.number()),
  hinted: z.array(z.number()),
  wrongCells: z.array(z.number()),
  mistakes: z.number(),
  hintsLeft: z.number(),
  solution: z.array(z.number()).nullable(),
});
const api = gamesApi("sudoku", boardSchema);
const DIGITS = [1, 2, 3, 4, 5, 6];

const PROBLEMS: Partial<Record<Exclude<MoveProblem, null>, string>> = {
  no_hints_left: "No hints left",
  not_allowed: "That cell can't change",
  try_again: "Couldn't send that. Try again",
};

/** Sudoku 6 x 6: fill every row, column and 2 x 3 box with 1 to 6. */
export function SudokuScreen() {
  return (
    <GameFrame gameId="sudoku">
      <SudokuGame />
    </GameFrame>
  );
}

function SudokuGame() {
  const { play, problem, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  const [selected, setSelected] = useState<number | null>(null);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const shown = board.solution ?? board.values;
  const canChange = (cell: number) => board.givens[cell] === 0 && !board.hinted.includes(cell);

  return (
    <>
      <p className="m-0 text-center font-semibold" aria-live="polite">
        {problem !== null && PROBLEMS[problem] !== undefined ? PROBLEMS[problem] : `Mistakes: ${board.mistakes}`}
      </p>
      <div role="grid" aria-label="Sudoku grid" className="mx-auto grid grid-cols-6 overflow-hidden rounded-tab bg-ink shadow-card">
        {shown.map((value, cell) => {
          const row = Math.floor(cell / 6);
          const col = cell % 6;
          const wrong = board.wrongCells.includes(cell);
          const given = board.givens[cell] !== 0;
          return (
            <button
              type="button"
              role="gridcell"
              key={cell}
              aria-label={`Row ${row + 1} column ${col + 1}, ${value === 0 ? "empty" : value}${wrong ? ", wrong" : ""}${given ? ", given" : ""}`}
              aria-selected={selected === cell}
              disabled={!playing}
              onClick={() => setSelected(cell)}
              className={`grid size-12 place-items-center text-xl ${given ? "font-extrabold" : "font-semibold"} ${
                selected === cell ? "bg-amber" : wrong ? "bg-letter-present" : "bg-card"
              } ${col === 2 ? "mr-0.5" : "mr-px"} ${row % 2 === 1 && row < 5 ? "mb-0.5" : "mb-px"}`}
            >
              {value === 0 ? "" : value}
            </button>
          );
        })}
      </div>
      {playing ? (
        <>
          <div className="grid grid-cols-6 gap-1.5" aria-label="Numbers">
            {DIGITS.map((digit) => (
              <button
                type="button"
                key={digit}
                disabled={selected === null || sending || !canChange(selected)}
                onClick={() => selected !== null && void sendMove({ type: "enter", cell: selected, digit })}
                className="min-h-13 rounded-tab bg-key text-xl font-extrabold disabled:opacity-50"
              >
                {digit}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={selected === null || sending || !canChange(selected)}
              onClick={() => selected !== null && void sendMove({ type: "erase", cell: selected })}
              className="min-h-11 rounded-tab bg-key font-semibold disabled:opacity-50"
            >
              Erase cell
            </button>
            <button
              type="button"
              disabled={selected === null || sending || board.hintsLeft === 0 || !canChange(selected)}
              onClick={() => selected !== null && void sendMove({ type: "hint", cell: selected })}
              className="min-h-11 rounded-tab bg-key font-semibold disabled:opacity-50"
            >
              Use a hint ({board.hintsLeft})
            </button>
          </div>
          <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
        </>
      ) : (
        <GameResult play={play} details={<p className="m-0 text-center text-sm">{board.mistakes} mistakes</p>} />
      )}
    </>
  );
}
