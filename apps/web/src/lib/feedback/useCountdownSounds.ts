import { useEffect, useRef } from "react";
import { feedback } from "./feedback";

/**
 * Countdown sounds from the design: a beep on 3, 2 and 1, and "go" with a long buzz when the
 * round starts (the countdown screen closes at zero, so "go" plays as it closes).
 */
export function useCountdownSounds(msLeft: number) {
  const seconds = Math.max(0, Math.ceil(msLeft / 1000));
  const lastMsLeft = useRef(msLeft);
  useEffect(() => {
    lastMsLeft.current = msLeft;
  }, [msLeft]);
  useEffect(() => {
    if (seconds >= 1 && seconds <= 3) feedback("beep");
  }, [seconds]);
  useEffect(
    () => () => {
      // Only a countdown that actually reached the end says "go"; leaving early stays quiet.
      if (lastMsLeft.current < 1200) feedback("go");
    },
    [],
  );
}
