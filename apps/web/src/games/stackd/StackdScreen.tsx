import { useCallback, useState } from "react";
import { z } from "zod";
import { dropDueLetters, lettersFor, STACKD_COLUMNS, STACKD_ROWS } from "../../../../../shared/games/stackdBoard";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";

/** StackD's part of the play view (server/games/stackd/stackdGame.ts `view`). */
const tileSchema = z.object({ id: z.number(), letter: z.string() });
const boardSchema = z.object({
  board: z.object({ columns: z.array(z.array(tileSchema)), dropped: z.number() }),
  feed: z.array(z.string()),
  salt: z.number(),
  words: z.array(z.string()),
  wrongWords: z.number(),
  combo: z.number(),
  score: z.number(),
});
const api = gamesApi("stackd", boardSchema);
const STACKD_CELLS = STACKD_COLUMNS * STACKD_ROWS;

const PROBLEMS: Partial<Record<Exclude<MoveProblem, null>, string>> = {
  too_short: "Words need 3 or more letters",
  not_allowed: "Those letters moved. Try again",
  try_again: "Couldn't send that. Try again",
};

/** StackD: 60 seconds. Make words from falling letters; longer words and combos score more. */
export function StackdScreen() {
  return (
    <GameFrame gameId="stackd">
      <StackdGame />
    </GameFrame>
  );
}

function StackdGame() {
  const { play, problem, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  const [selected, setSelected] = useState<number[]>([]);
  const clock = useFrameClock(play, reload);
  const send = useCallback(async () => {
    const tileIds = selected;
    setSelected([]);
    await sendMove({ type: "word", tileIds });
  }, [selected, sendMove]);

  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const view = play.board;
  const playing = play.status === "in_progress";
  // Same falling rule as the server (shared/games/stackdBoard.ts), drawn at the phone's clock.
  const board = playing ? dropDueLetters(view.board, view.feed, view.salt, clock.elapsedMs) : view.board;
  const word = lettersFor(board, selected) ?? "";

  const toggle = (id: number) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  const placed = board.columns.reduce((sum, column) => sum + column.length, 0);
  const message = problem !== null ? PROBLEMS[problem] : undefined;

  return (
    <>
      <div
        aria-live="polite"
        className="grid h-11 flex-none place-items-center rounded-full bg-card text-2xl font-extrabold tracking-t14em shadow-icon-button"
      >
        {word || message}
      </div>
      <div className="flex flex-none items-center gap-2 text-mini font-extrabold text-soft">
        <span>BOARD</span>
        <meter
          aria-label="How full the board is"
          min={0}
          max={STACKD_CELLS}
          value={placed}
          className="h-2 flex-1 overflow-hidden rounded-full meter-bar meter-fill-amber"
        />
        <span>
          {placed}/{STACKD_CELLS} · {view.words.length} words · {view.score} pts{view.combo > 1 ? ` · x${view.combo}` : ""}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div role="grid" aria-label="Letters" className="flex gap-1.5 rounded-card bg-card/55 p-1.75">
          {Array.from({ length: STACKD_COLUMNS }, (_, column) => (
            <div key={column} role="row" className="flex flex-col-reverse gap-1.5">
              {Array.from({ length: STACKD_ROWS }, (_, row) => {
                const tile = board.columns[column]?.[row];
                if (tile === undefined) return <span key={row} aria-hidden="true" className="h-11.5 w-11.5 rounded-r11 bg-ink/5" />;
                const order = selected.indexOf(tile.id);
                const isSelected = order >= 0;
                return (
                  <button
                    type="button"
                    role="gridcell"
                    key={tile.id}
                    aria-pressed={isSelected}
                    aria-label={tile.letter}
                    disabled={!playing}
                    onClick={() => toggle(tile.id)}
                    className={`relative grid h-11.5 w-11.5 place-items-center rounded-r11 text-size-23 font-extrabold shadow-icon-button transition-transform duration-200 ${isSelected ? "-translate-y-0.75 bg-game-stackd" : "bg-card"}`}
                  >
                    {isSelected && <span className="absolute top-0.25 left-1.25 text-size-9 font-bold">{order + 1}</span>}
                    {tile.letter}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {playing ? (
        <div className="flex flex-none gap-2">
          <button type="button" className="btn o sm flex-none" disabled={selected.length === 0} onClick={() => setSelected([])}>
            Clear
          </button>
          <GiveUpButton timed label="End" className="btn o sm flex-none" onConfirm={() => void giveUp()} />
          <button type="button" className="btn sm flex-1 bg-ink text-card" disabled={selected.length < 3 || sending} onClick={() => void send()}>
            Submit word
          </button>
        </div>
      ) : (
        <GameResult
          play={play}
          details={
            <p className="m-0 text-center text-sm">
              {view.words.length} words{view.words.length > 0 ? `: ${view.words.join(", ")}` : ""}
            </p>
          }
        />
      )}
    </>
  );
}
