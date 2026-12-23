import { createContext, useContext, useEffect, type ReactNode } from "react";

/**
 * Lets a game screen put its clock in the game's top bar (design S2), which GameFrame draws.
 * A game calls useShowClock("1:12"); the frame shows whatever the game last reported.
 */
const ClockSlot = createContext<((text: string | null) => void) | null>(null);

export function ClockSlotProvider({ onClock, children }: { onClock: (text: string | null) => void; children: ReactNode }) {
  return <ClockSlot.Provider value={onClock}>{children}</ClockSlot.Provider>;
}

export function useShowClock(text: string | null) {
  const setClock = useContext(ClockSlot);
  useEffect(() => {
    setClock?.(text);
  }, [setClock, text]);
  useEffect(() => () => setClock?.(null), [setClock]);
}

/** The clock text the frame shows: counts up for untimed games, down for timed ones. */
export function clockText(elapsedMs: number, secondsLeft: number | null): string {
  const seconds = secondsLeft ?? Math.floor(elapsedMs / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

