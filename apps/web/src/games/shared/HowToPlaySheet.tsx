import { useState } from "react";
import { Button } from "../../design-system";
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

/**
 * How to play (prototype S1). The game's clock only starts when the player taps Start,
 * because the game is opened (and timed) after this screen.
 */
export function HowToPlaySheet({ gameId, colourClass, initial, onStart }: { gameId: string; colourClass: string; initial: string; onStart: () => void }) {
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
    <div className="flex flex-1 flex-col gap-2.5">
      <div className={`grid h-28 place-items-center rounded-hero ${colourClass}`}>
        <span className="grid size-16 place-items-center rounded-card bg-card text-heading font-extrabold">{initial}</span>
      </div>
      <h2 className="m-0 mt-1 text-title font-extrabold">How to play</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {howTo.steps.map((step) => (
          <li key={step.text} className="flex min-h-12 items-center gap-3 rounded-tab bg-card px-3 py-2 text-sm font-semibold shadow-icon-button">
            <span aria-hidden="true" className={`grid size-7 flex-none place-items-center rounded-full text-xs font-bold ${colourClass}`}>
              {step.mark}
            </span>
            {step.text}
          </li>
        ))}
      </ul>
      <p className="m-0 text-sm text-muted">You get one scored attempt a day. {howTo.note}</p>
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <Button onClick={start}>Start</Button>
        <label className="flex items-center justify-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />
          Don't show this again
        </label>
      </div>
    </div>
  );
}
