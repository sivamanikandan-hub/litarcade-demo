import { formatDuration } from "../../lib/formatDuration";
import { GameResult } from "../shared/GameResult";
import type { KyndictoPlay } from "./kyndictoApi";

/** KYNdicto's result: tries used ("4/6", or "X/6" when not solved), the word, its meaning and the time. */
export function ResultCard({ play }: { play: KyndictoPlay }) {
  const { answer, attempts, maxAttempts } = play.board;
  if (play.result === null || answer === null) return null;
  const { solved, durationMs } = play.result;
  return (
    <GameResult
      play={play}
      headline={`${solved ? attempts.length : "X"}/${maxAttempts}`}
      line={`${answer.word} · ${formatDuration(durationMs)}`}
      revealWord={answer.word}
      details={
        <p className="m-0 rounded-card bg-card px-3.5 py-2.5 text-sm shadow-card">
          <b>{answer.word}</b> <i>{answer.partOfSpeech}</i> {answer.definition}
        </p>
      }
    />
  );
}
