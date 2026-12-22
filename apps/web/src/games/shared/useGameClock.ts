import { useEffect, useState } from "react";
import type { PlayView } from "../../api/gamesApi";

export interface GameClock {
  /** Milliseconds since the player opened the game, by the server's clock (estimated between answers). */
  readonly elapsedMs: number;
  /** Whole seconds left in a timed game, or null for untimed games. */
  readonly secondsLeft: number | null;
}

/**
 * The game clock on the phone, re-synced with the server on every answer. Only for display
 * (falling letters, countdown): the server alone decides times and when time is up.
 * Calls `onTimeUp` once when a timed game reaches zero, so the screen can fetch the result.
 */
export function useGameClock(play: PlayView<unknown> | null, onTimeUp: () => void): GameClock {
  const running = play !== null && play.status === "in_progress";
  const serverElapsed = play?.elapsedMs ?? 0;
  const limit = play?.timeLimitMs ?? null;
  const [elapsedMs, setElapsedMs] = useState(serverElapsed);

  useEffect(() => {
    if (!running) return;
    const syncedAt = Date.now();
    let calledTimeUp = false;
    const tick = () => {
      const now = serverElapsed + (Date.now() - syncedAt);
      setElapsedMs(now);
      if (limit !== null && now >= limit && !calledTimeUp) {
        calledTimeUp = true;
        onTimeUp();
      }
    };
    const timer = setInterval(tick, 200);
    tick();
    return () => clearInterval(timer);
  }, [running, serverElapsed, limit, onTimeUp]);

  const shownElapsed = running ? elapsedMs : serverElapsed;
  return {
    elapsedMs: shownElapsed,
    secondsLeft: limit === null ? null : Math.max(0, Math.ceil((limit - shownElapsed) / 1000)),
  };
}
