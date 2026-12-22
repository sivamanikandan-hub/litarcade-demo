import { useCallback, useState } from "react";
import { z } from "zod";
import { dropDueLetters, lettersFor, STACKD_COLUMNS, STACKD_ROWS } from "../../../../../shared/games/stackdBoard";
import { gamesApi } from "../../api/gamesApi";
import { Button } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame, type MoveProblem } from "../shared/useDailyGame";
import { useGameClock } from "../shared/useGameClock";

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
  const clock = useGameClock(play, reload);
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

  return (
    <>
      <div className="flex justify-between font-semibold" aria-live="polite">
        <span>{clock.secondsLeft ?? 0} s left</span>
        <span>{view.combo > 1 ? `Combo x${view.combo}` : ""}</span>
        <span>Score {view.score}</span>
      </div>
      <div role="grid" aria-label="Letters" className="grid grid-cols-6 gap-1 rounded-card bg-card p-2 shadow-card">
        {Array.from({ length: STACKD_COLUMNS }, (_, column) => (
          <div key={column} role="row" className="flex flex-col-reverse gap-1">
            {Array.from({ length: STACKD_ROWS }, (_, row) => {
              const tile = board.columns[column]?.[row];
              if (tile === undefined) return <span key={row} aria-hidden="true" className="aspect-square" />;
              const isSelected = selected.includes(tile.id);
              return (
                <button
                  type="button"
                  role="gridcell"
                  key={tile.id}
                  aria-pressed={isSelected}
                  aria-label={tile.letter}
                  disabled={!playing}
                  onClick={() => toggle(tile.id)}
                  className={`grid aspect-square place-items-center rounded-tag text-xl font-extrabold ${isSelected ? "bg-ink text-card" : "bg-game-stackd text-ink"}`}
                >
                  {tile.letter}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="m-0 min-h-8 text-center text-2xl font-extrabold tracking-widest" aria-live="polite">
        {word || (problem !== null && PROBLEMS[problem] !== undefined ? PROBLEMS[problem] : "")}
      </p>
      {playing ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={selected.length === 0} onClick={() => setSelected([])}>
              Clear letters
            </Button>
            <Button disabled={selected.length < 3 || sending} onClick={() => void send()}>
              Send word
            </Button>
          </div>
          <GiveUpButton timed onConfirm={() => void giveUp()} />
        </>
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
