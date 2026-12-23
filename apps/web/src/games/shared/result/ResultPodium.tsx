import { CrownIcon, NameWithStreak, PlayerAvatar } from "../../../design-system";
import { assetUrl } from "../../../lib/assetUrl";
import { ordinal } from "../../../lib/dates";
import { formatDuration } from "../../../lib/formatDuration";
import type { Podium, PodiumScope } from "../resultApi";
import { Confetti } from "./Confetti";

const SCOPES = [
  { id: "friends", label: "Friends" },
  { id: "lit_arcade", label: "Lit Arcade" },
  { id: "global", label: "Global" },
] as const satisfies readonly { id: PodiumScope; label: string }[];

/** Step height and look for each place: the winner stands highest, in the middle. The streak sits by every name (Jan, 15 Dec). */
const STEPS = {
  1: { step: "h-18.5 bg-card anim-delay-100", place: "text-title", name: "text-xs", delay: "anim-delay-0" },
  2: { step: "h-15.5 bg-card/82 anim-delay-300", place: "text-sm", name: "text-mini", delay: "anim-delay-250" },
  3: { step: "h-13.5 bg-card/82 anim-delay-300", place: "text-sm", name: "text-mini", delay: "anim-delay-250" },
} as const;

interface ResultPodiumProps {
  readonly podium: Podium | null;
  readonly scope: PodiumScope;
  readonly onScope: (scope: PodiumScope) => void;
}

/** Today's top 3 for this game, standing on a podium (design S4, S4B, S4C). */
export function ResultPodium({ podium, scope, onScope }: ResultPodiumProps) {
  const [first, second, third] = podium?.top ?? [];
  return (
    <section aria-label="Today's podium" className="relative flex-none overflow-hidden rounded-r26 bg-burst-amber px-3 pt-3 shadow-hero-strong">
      <Confetti />
      <div className="relative z-2 flex items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Board" className="inline-flex gap-0.5 rounded-full bg-ink p-0.75">
          {SCOPES.map((option) => (
            <button
              type="button"
              role="radio"
              aria-checked={scope === option.id}
              key={option.id}
              onClick={() => onScope(option.id)}
              className={`rounded-full px-2.25 py-0.75 text-size-10-5 font-extrabold whitespace-nowrap ${scope === option.id ? "bg-card text-ink" : "text-card"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {podium?.myPlace != null && (
          <b className="text-label">
            You: {ordinal(podium.myPlace)}
          </b>
        )}
      </div>
      {podium === null ? (
        <p className="m-0 py-16 text-center text-sm font-bold">Loading…</p>
      ) : (
        <ol aria-label="Top 3 today" className="relative m-0 mt-1 grid list-none grid-cols-podium items-end gap-1 p-0">
          {[second, first, third].map((row, column) =>
            row === undefined ? (
              <li key={`empty-${column}`} />
            ) : (
              <li key={row.place} className={`rpop anim-once flex min-w-0 flex-col items-center ${STEPS[row.place as 1 | 2 | 3].delay}`}>
                <span className={`relative z-2 -mb-1.25 ${row.place === 1 ? "mt-7" : ""}`}>
                  {row.place === 1 && (
                    <span className="rcrown anim-once absolute -top-6.5 left-1/2 z-3 text-card drop-shadow-figure">
                      <CrownIcon size={28} />
                    </span>
                  )}
                  {row.poseId !== null ? (
                    <img src={assetUrl(`looks/poses/${row.poseId}.webp`)} alt="" className={`block w-auto drop-shadow-figure ${row.place === 1 ? "h-28.25" : "h-25.75"}`} />
                  ) : (
                    <span className="mb-2 block">
                      <PlayerAvatar avatarId={row.avatarId} backgroundId="meadow" label="" />
                    </span>
                  )}
                </span>
                <span
                  className={`rstep anim-once box-border flex w-11/12 flex-col items-center gap-0.25 rounded-t-xl border-2 border-b-0 border-ink pt-1.75 leading-x1-1 ${STEPS[row.place as 1 | 2 | 3].step}`}
                >
                  <b className={STEPS[row.place as 1 | 2 | 3].place}>{ordinal(row.place)}</b>
                  <b className={`max-w-full truncate whitespace-nowrap ${STEPS[row.place as 1 | 2 | 3].name}`}>
                    <NameWithStreak name={row.isMe ? "You" : row.name} streakDays={row.streakDays} />
                  </b>
                  <span className="text-size-10-5 font-bold text-brown-ink tabular-nums">{formatDuration(row.durationMs)}</span>
                </span>
              </li>
            ),
          )}
        </ol>
      )}
      <div className="-mx-3 border-t-2 border-ink" />
    </section>
  );
}
