import { useState } from "react";
import { Button, Card, ConfirmDialog } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { useFrameClock } from "../shared/useFrameClock";
import { Keyboard } from "./Keyboard";
import { LetterGrid } from "./LetterGrid";
import { ResultCard } from "./ResultCard";
import { useKyndicto, type KyndictoMessage } from "./useKyndicto";

const MESSAGES: Record<Exclude<KyndictoMessage, null>, string> = {
  not_a_word: "Not in the word list",
  too_short: "Type all 5 letters",
  try_again: "Couldn't send that. Try again",
};

/** KYNdicto: today's 5-letter word in 6 tries. Signed-in players only for now (guest play comes later). */
export function KyndictoScreen() {
  return (
    <GameFrame gameId="kyndicto">
      <KyndictoGame />
    </GameFrame>
  );
}

function KyndictoGame() {
  const { play, typed, message, loadFailed, reload, typeLetter, deleteLetter, submit, giveUp } = useKyndicto();
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  useFrameClock(play);

  if (loadFailed) {
    return (
      <Card>
        <p className="m-0">We couldn't load today's puzzle.</p>
        <Button onClick={reload}>Try again</Button>
      </Card>
    );
  }
  if (play === null) return <p className="text-muted">Loading…</p>;

  return (
    <>
      <LetterGrid play={play} typed={typed} />
      <p role="status" aria-live="polite" className="m-0 min-h-5 text-center text-sm font-semibold">
        {message === null ? "" : MESSAGES[message]}
      </p>
      {play.status === "in_progress" ? (
        <>
          <Keyboard play={play} onLetter={typeLetter} onDelete={deleteLetter} onEnter={() => void submit()} />
          {/* Giving up still counts as a game played for the streak (Jan, 15 Dec 2026). */}
          <button type="button" onClick={() => setConfirmGiveUp(true)} className="btn o sm self-center">
            Give up
          </button>
          <ConfirmDialog
            open={confirmGiveUp}
            title="Give up today's word?"
            confirmLabel="Give up"
            cancelLabel="Keep playing"
            onConfirm={() => {
              setConfirmGiveUp(false);
              void giveUp();
            }}
            onCancel={() => setConfirmGiveUp(false)}
          />
        </>
      ) : (
        <ResultCard play={play} />
      )}
    </>
  );
}
