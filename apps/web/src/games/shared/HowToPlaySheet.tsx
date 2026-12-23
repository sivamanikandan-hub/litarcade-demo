import { useState } from "react";
import { Button, GameIcon } from "../../design-system";
import { HOW_TO_PLAY } from "../howToPlay";

const SEEN_KEY = (gameId: string) => `lit-arcade-how-to-play-seen:${gameId}`;

/** Whether the player asked not to see a game's How to play again (kept on this phone only). */
export function hasSeenHowToPlay(gameId: string): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY(gameId)) === "yes";
  } catch {
    return false;
  }
}

/** Marks for KYNdicto's colour rules use the result tiles themselves; other games use their colour. */
const KYNDICTO_MARKS = ["tile g", "tile y", "tile x"] as const;

/**
 * How to play (design S1). The game's clock only starts when the player taps Start,
 * because the game is opened (and timed) after this screen.
 */
export function HowToPlaySheet({ gameId, colourClass, onStart }: { gameId: string; colourClass: string; onStart: () => void }) {
  const howTo = HOW_TO_PLAY[gameId];
  const [dontShow, setDontShow] = useState(false);
  if (howTo === undefined) return null;
  const start = () => {
    if (dontShow) {
      try {
        window.localStorage.setItem(SEEN_KEY(gameId), "yes");
      } catch {
        // Storage off: the sheet simply shows again next time.
      }
    }
    onStart();
  };
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className={`card items-center p-5 ${colourClass}`}>
        <div className="grid h-18 w-18 place-items-center rounded-tab-bar bg-card">
          <GameIcon gameId={gameId} size={36} />
        </div>
      </div>
      <h2 className="h2">How to play</h2>
      {howTo.steps.map((step, i) => (
        <div key={step.text} className="lr">
          <span className={`h-8 w-8 text-sm ${gameId === "kyndicto" ? (KYNDICTO_MARKS[i] ?? "tile") : `tile ${colourClass}`}`}>{step.mark}</span>
          <span className="grow font-semibold">{step.text}</span>
        </div>
      ))}
      <p className="s">You get one scored attempt a day. {howTo.note}</p>
      <div className="mt-auto flex flex-col gap-2">
        <Button variant="accent" onClick={start}>
          Start
        </Button>
        <label className="s flex items-center justify-center gap-2">
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          Don't show this again
        </label>
      </div>
    </div>
  );
}
