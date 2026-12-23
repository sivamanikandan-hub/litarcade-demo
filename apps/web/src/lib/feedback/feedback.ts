import { playSound, type SoundName } from "./sounds";

/**
 * One call for the design's sound plus a short phone buzz (prototype v2 "Motion and sound").
 * Sound follows the player's Sound setting. Buzzing uses navigator.vibrate, which Android
 * browsers have and iPhones do not.
 */
const BUZZ_MS: Partial<Record<SoundName, number | number[]>> = {
  tap: 8,
  key: 6,
  tab: 10,
  sheet: 14,
  ok: [18, 60, 28, 60, 45],
  win: [18, 60, 28, 60, 45],
  go: 90,
  beep: 25,
  nope: [30, 40, 30],
  toggle: 10,
};

let soundOn = true;

/** Called when settings load or the player flips the Sound switch. */
export function setSoundOn(on: boolean) {
  soundOn = on;
}

export function feedback(name: SoundName) {
  if (soundOn) playSound(name);
  const buzz = BUZZ_MS[name];
  if (buzz !== undefined && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(buzz);
    } catch {
      // Some browsers refuse to buzz without a tap first; that's fine.
    }
  }
}
