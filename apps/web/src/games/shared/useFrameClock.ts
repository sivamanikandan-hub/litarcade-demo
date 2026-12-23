import type { PlayView } from "../../api/gamesApi";
import { clockText, useShowClock } from "./gameChrome";
import { useGameClock, type GameClock } from "./useGameClock";

const NOTHING = () => undefined;

/**
 * The game clock, also shown in the game's top bar: counting up for untimed games, down for
 * timed ones. `onTimeUp` runs once when a timed game reaches zero.
 */
export function useFrameClock(play: PlayView<unknown> | null, onTimeUp: () => void = NOTHING): GameClock {
  const clock = useGameClock(play, onTimeUp);
  useShowClock(play === null ? null : clockText(clock.elapsedMs, clock.secondsLeft));
  return clock;
}
