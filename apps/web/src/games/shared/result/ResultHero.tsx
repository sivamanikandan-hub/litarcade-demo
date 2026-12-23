import { FlameIcon } from "../../../design-system";
import { ordinal } from "../../../lib/dates";
import { Confetti } from "./Confetti";

interface ResultHeroProps {
  readonly gameName: string;
  /** e.g. "Mon, 14 Dec". */
  readonly dateLabel: string;
  readonly solved: boolean;
  /** The big line: "4/6", "9 words", or "So close" when not solved. */
  readonly headline: string;
  /** Under it: the answer and time ("CHARM · 1:42.318"). */
  readonly line: string;
  /** Shown as tiles when the word wasn't found (S5 "Today's word was"). */
  readonly revealWord?: string | undefined;
  readonly streakDays: number | null;
  readonly streakKept: boolean;
  readonly placeToday: number | null;
}

/** The top result card (design S4 solved, S5 not solved): stamp, big result, pills. */
export function ResultHero({ gameName, dateLabel, solved, headline, line, revealWord, streakDays, streakKept, placeToday }: ResultHeroProps) {
  const pill = "rpop anim-once inline-flex items-center gap-1.25 rounded-full border-2 border-ink bg-card px-2.5 py-1 text-chip font-extrabold shadow-drop-3";
  return (
    <section
      aria-label="Your result"
      className={`rshake anim-once relative flex flex-none flex-col items-center gap-2 overflow-hidden rounded-r26 px-3 py-3.5 text-center shadow-hero-strong ${solved ? "bg-burst-mint" : "bg-burst-lilac"}`}
    >
      {solved && <Confetti />}
      <div className="relative flex w-full items-center justify-between gap-2">
        <span className="rounded-full bg-ink px-2.75 py-1.25 text-mini font-extrabold tracking-t06em text-card">{gameName.toUpperCase()} · TODAY</span>
        <b className="text-label">{dateLabel}</b>
      </div>
      <span className="rstamp anim-once relative inline-block rounded-r14 border-3 border-ink bg-card px-3.5 py-1 text-heading font-extrabold tracking-t04em shadow-drop-4">
        {solved ? "SOLVED" : "NOT SOLVED"}
      </span>
      <b className="relative text-size-44 leading-none">{headline}</b>
      <span className="relative text-chip font-bold">{revealWord !== undefined ? "Today's word was" : line}</span>
      {revealWord !== undefined && (
        <div aria-label={revealWord} className="flex justify-center gap-1.25">
          {[...revealWord].map((letter, index) => (
            <span key={index} aria-hidden="true" className="tile g h-9.5 w-9.5 border-2 border-ink text-base">
              {letter}
            </span>
          ))}
        </div>
      )}
      {streakDays !== null && (
        <div className="flex flex-wrap justify-center gap-1.5">
          <span className={`${pill} anim-delay-550`}>
            <span className="flex text-kyn-red">
              <FlameIcon size={14} />
            </span>
            {streakDays} days{streakKept ? ", streak kept" : ""}
          </span>
          {placeToday !== null && <span className={`${pill} anim-delay-700`}>{ordinal(placeToday)} today</span>}
        </div>
      )}
    </section>
  );
}
