import { useEffect } from "react";
import { feedback } from "../../../lib/feedback/feedback";

/** Where each paper bit falls from, its colour and tilt, and when it starts (design S4). */
const BITS = [
  "left-1/14 bg-game-kyndicto -rotate-25 anim-delay-0",
  "left-2/9 bg-card rotate-30 anim-delay-300",
  "left-3/8 bg-game-acrossdown -rotate-10 anim-delay-150",
  "left-5/8 bg-game-one-by-one rotate-35 anim-delay-400",
  "left-7/9 bg-card -rotate-30 anim-delay-200",
  "left-12/13 bg-ink rotate-20 anim-delay-500",
];

/** A result screen can show confetti in two places at once; it should cheer only once. */
let lastCheerAt = 0;

/** Paper bits that fall once over a result card, with the win sound (Celebrate motion, results only). */
export function Confetti() {
  useEffect(() => {
    const now = Date.now();
    if (now - lastCheerAt > 1500) feedback("win");
    lastCheerAt = now;
  }, []);
  return (
    <>
      {BITS.map((bit) => (
        <span key={bit} aria-hidden="true" className={`rbit anim-once absolute top-11.5 h-3.75 w-2 rounded-r3 border-2 border-ink ${bit}`} />
      ))}
    </>
  );
}
