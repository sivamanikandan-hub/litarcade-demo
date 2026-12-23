import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useFrameClock } from "../shared/useFrameClock";
import { useDailyGame } from "../shared/useDailyGame";
import { WordKeyboard } from "../shared/WordKeyboard";

/** One by One's part of the play view (server/games/oneByOne/oneByOneGame.ts `view`). */
const boardSchema = z.object({
  length: z.number(),
  boxes: z.array(z.string().nullable()),
  guessed: z.array(z.string()),
  wrong: z.number(),
  triesLeft: z.number(),
  hintsLeft: z.number(),
});
const api = gamesApi("one_by_one", boardSchema);

/** One by One: open the hidden word one letter at a time. */
export function OneByOneScreen() {
  return (
    <GameFrame gameId="one_by_one">
      <OneByOneGame />
    </GameFrame>
  );
}

function OneByOneGame() {
  const { play, problem, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  useFrameClock(play);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const found = new Set(board.boxes.filter((letter): letter is string => letter !== null));
  const missed = board.guessed.filter((letter) => !found.has(letter));
  const keyColours = new Map<string, string>([
    ...[...found].map((letter): [string, string] => [letter, "bg-green-deep text-card"]),
    ...missed.map((letter): [string, string] => [letter, "bg-letter-absent text-card"]),
  ]);
  const totalTries = board.triesLeft + board.wrong;

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5">
        <div aria-label="Hidden word" className="flex justify-center gap-1.5">
          {board.boxes.map((letter, index) => (
            <span
              key={index}
              aria-label={letter ?? "hidden"}
              className={`grid h-12 w-10 flex-none place-items-center rounded-r11 text-size-19 font-extrabold text-card ${letter === null ? "bg-line" : "animate-rise bg-green-deep"}`}
            >
              {letter ?? ""}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="mt-2 flex justify-center gap-1.5">
          {Array.from({ length: totalTries }, (_, index) => (
            <span key={index} className={`size-3.5 rounded-full ${index < board.wrong ? "bg-kyn-red" : "bg-ink/15"}`} />
          ))}
        </div>
        <p className="m-0 text-sm font-extrabold" aria-live="polite">
          {problem === "try_again" ? "Couldn't send that. Try again" : `${board.triesLeft} tries left`}
        </p>
        {missed.length > 0 && (
          <div aria-label="Wrong letters" className="flex justify-center gap-1.5">
            {missed.map((letter) => (
              <span key={letter} className="rounded-tag bg-key px-2 py-0.5 text-chip font-extrabold text-soft line-through">
                {letter}
              </span>
            ))}
          </div>
        )}
      </div>
      {playing ? (
        <>
          <WordKeyboard
            disabled={sending}
            usedLetters={board.guessed}
            keyColours={keyColours}
            onLetter={(letter) => void sendMove({ type: "letter", letter })}
          />
          <div className="flex flex-none justify-center gap-2">
            <button type="button" className="btn o sm" disabled={sending || board.hintsLeft === 0} onClick={() => void sendMove({ type: "hint" })}>
              Use a hint ({board.hintsLeft})
            </button>
            <GiveUpButton timed={false} className="btn o sm" onConfirm={() => void giveUp()} />
          </div>
        </>
      ) : (
        <GameResult play={play} />
      )}
    </>
  );
}
