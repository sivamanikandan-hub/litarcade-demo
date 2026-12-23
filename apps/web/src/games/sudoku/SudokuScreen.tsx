import { useState } from "react";
import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { ConfirmDialog } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";
import { SudokuCell } from "./SudokuCell";
import { useSudokuTools } from "./useSudokuTools";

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
  const [chosen, setSelected] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const tools = useSudokuTools();
  useFrameClock(play);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const shown = board.solution ?? board.values;
  const canChange = (cell: number | null): cell is number => cell !== null && cell >= 0 && board.givens[cell] === 0 && !board.hinted.includes(cell);
  // Until the player taps a square, the first empty one is ready, so the number pad never looks dead.
  const selected = chosen ?? (playing ? board.values.findIndex((value, cell) => value === 0 && board.givens[cell] === 0) : -1);
  const playerCells = board.values.flatMap((value, cell) => (value !== 0 && canChange(cell) ? [cell] : []));

  const enter = (digit: number) => {
    if (!canChange(selected)) return;
    if (tools.notesOn) return tools.toggleNote(selected, digit);
    tools.remember(selected, board.values[selected] ?? 0);
    tools.clearNotes(selected);
    void sendMove({ type: "enter", cell: selected, digit });
  };
  const erase = () => {
    if (!canChange(selected)) return;
    tools.clearNotes(selected);
    if ((board.values[selected] ?? 0) === 0) return;
    tools.remember(selected, board.values[selected] ?? 0);
    void sendMove({ type: "erase", cell: selected });
  };
  const undo = () => {
    const last = tools.takeLast();
    if (last === undefined || !canChange(last.cell)) return;
    setSelected(last.cell);
    void sendMove(last.before === 0 ? { type: "erase", cell: last.cell } : { type: "enter", cell: last.cell, digit: last.before });
  };
  // Reset clears every number the player typed (givens and hints stay). Mistakes already made still count.
  const reset = () => {
    setConfirmReset(false);
    tools.forgetAll();
    for (const cell of playerCells) void sendMove({ type: "erase", cell });
  };

  const tool = "grid h-9 place-items-center rounded-xl bg-card text-chip font-bold shadow-icon-button disabled:bg-off disabled:text-off-ink disabled:shadow-none";
  return (
    <>
      <div className="flex flex-none justify-between text-chip" aria-live="polite">
        <span>
          {problem !== null && PROBLEMS[problem] !== undefined ? (
            PROBLEMS[problem]
          ) : (
            <>
              Mistakes <b className="text-down">{board.mistakes}</b>
            </>
          )}
        </span>
        <span>Notes {tools.notesOn ? "on" : "off"}</span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div role="grid" aria-label="Sudoku grid" className="grid grid-cols-6 overflow-hidden rounded-r18 bg-card shadow-icon-button">
          {shown.map((value, cell) => (
            <SudokuCell
              key={cell}
              cell={cell}
              value={value}
              given={board.givens[cell] !== 0 || board.hinted.includes(cell)}
              wrong={board.wrongCells.includes(cell)}
              selected={selected === cell}
              notes={tools.notes.get(cell) ?? []}
              disabled={!playing}
              onSelect={() => setSelected(cell)}
            />
          ))}
        </div>
      </div>
      {playing ? (
        <>
          <div className="grid flex-none grid-cols-6 gap-1.5" aria-label="Numbers">
            {DIGITS.map((digit) => (
              <button
                type="button"
                key={digit}
                disabled={sending || !canChange(selected)}
                onClick={() => enter(digit)}
                className={`grid h-11 place-items-center rounded-r14 text-lg font-extrabold shadow-icon-button disabled:opacity-50 ${tools.notesOn ? "bg-sage-pale text-soft" : "bg-card"}`}
              >
                {digit}
              </button>
            ))}
          </div>
          <div className="grid flex-none grid-cols-4 gap-1.5">
            <button type="button" className={tool} disabled={sending || !canChange(selected)} onClick={erase}>
              Erase
            </button>
            <button type="button" className={tool} aria-pressed={tools.notesOn} onClick={() => tools.setNotesOn(!tools.notesOn)}>
              Notes {tools.notesOn ? "on" : "off"}
            </button>
            <button type="button" className={tool} disabled={sending || !tools.canUndo} onClick={undo}>
              Undo
            </button>
            <button type="button" className={tool} disabled={sending || playerCells.length === 0} onClick={() => setConfirmReset(true)}>
              Reset
            </button>
          </div>
          <div className="flex flex-none justify-center gap-2">
            <button
              type="button"
              className="btn o sm"
              disabled={sending || board.hintsLeft === 0 || !canChange(selected)}
              onClick={() => canChange(selected) && void sendMove({ type: "hint", cell: selected })}
            >
              Use a hint ({board.hintsLeft})
            </button>
            <GiveUpButton timed={false} className="btn o sm" onConfirm={() => void giveUp()} />
          </div>
          <ConfirmDialog
            open={confirmReset}
            title="Clear your numbers?"
            message="Every number you typed is cleared. Mistakes already made still count."
            confirmLabel="Reset"
            cancelLabel="Keep playing"
            onConfirm={reset}
            onCancel={() => setConfirmReset(false)}
          />
        </>
      ) : (
        <GameResult play={play} details={<p className="m-0 text-center text-sm">{board.mistakes} mistakes</p>} />
      )}
    </>
  );
}
