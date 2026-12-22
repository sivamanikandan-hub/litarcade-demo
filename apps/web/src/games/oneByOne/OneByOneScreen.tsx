import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { Button } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { LetterPad } from "../shared/LetterPad";
import { useDailyGame } from "../shared/useDailyGame";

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
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";

  return (
    <>
      <div aria-label="Hidden word" className="flex justify-center gap-1.5">
        {board.boxes.map((letter, index) => (
          <span
            key={index}
            aria-label={letter ?? "hidden"}
            className={`grid size-12 place-items-center rounded-tab text-2xl font-extrabold shadow-card ${letter === null ? "bg-game-one-by-one" : "bg-card"}`}
          >
            {letter ?? ""}
          </span>
        ))}
      </div>
      <p className="m-0 text-center font-semibold" aria-live="polite">
        {problem === "try_again" ? "Couldn't send that. Try again" : `${board.triesLeft} tries left · ${board.wrong} wrong`}
      </p>
      {playing ? (
        <>
          <LetterPad used={board.guessed} disabled={sending} onLetter={(letter) => void sendMove({ type: "letter", letter })} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={sending || board.hintsLeft === 0} onClick={() => void sendMove({ type: "hint" })}>
              Use a hint ({board.hintsLeft})
            </Button>
            <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
          </div>
        </>
      ) : (
        <GameResult play={play} />
      )}
    </>
  );
}
