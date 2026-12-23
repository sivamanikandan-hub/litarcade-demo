import type { Match } from "../faceOffApi";

/** Each side's round wins so far, from the placed rounds (a round's 1st place wins it). */
export function duelScore(match: Match): { mine: number; theirs: number } {
  const mine = match.rounds.filter((r) => r.places.some((p) => p.isMe && p.place === 1)).length;
  return { mine, theirs: match.rounds.length - mine };
}

/** The two chunky score boxes, amber for you and pink for them (design D7, D8). */
export function ScoreBoxes({ mine, theirs, big = false }: { mine: number; theirs: number; big?: boolean }) {
  const box = big ? "h-17.5 w-14.5 text-size-44" : "h-11 w-9.5 text-hero";
  return (
    <span aria-label={`${mine} to ${theirs}`} className="flex flex-none items-center gap-1.5">
      <b className={`scorepop anim-once grid flex-none place-items-center rounded-xl border-3 border-ink bg-amber italic shadow-drop-3 ${box}`}>{mine}</b>
      <b className="text-lg">:</b>
      <b className={`scorepop anim-once grid flex-none place-items-center rounded-xl border-3 border-ink bg-game-acrossdown italic shadow-drop-3 ${box}`}>{theirs}</b>
    </span>
  );
}
