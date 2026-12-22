import { useState } from "react";
import { Link } from "react-router";
import { CheckIcon, LoadingLine, LockIcon, Segmented, SubScreen, TrophyIcon } from "../../design-system";
import { formatPlayerDate } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { badgesApi, TAGLINE_PATH, type Badges } from "./badgesApi";

type Filter = "all" | "earned" | "locked";

/** All badges (prototype Y3): your tagline, earned badges with the day, and the ones closest to unlock with progress. */
export function BadgesScreen() {
  const badges = useLoad(badgesApi.get);
  const [filter, setFilter] = useState<Filter>("all");
  return (
    <SubScreen title="Badges">
      {badges.state.status !== "ready" ? (
        <LoadingLine failed={badges.state.status === "failed"} what="your badges" />
      ) : (
        <BadgeList badges={badges.state.data} filter={filter} setFilter={setFilter} />
      )}
    </SubScreen>
  );
}

function BadgeList({ badges, filter, setFilter }: { badges: Badges; filter: Filter; setFilter: (f: Filter) => void }) {
  return (
    <>
      <p className="m-0 text-sm font-bold">
        {badges.earned.length} of {badges.total}
      </p>
      <div className="flex items-center gap-2 rounded-card bg-cream px-3 py-2.5 shadow-card">
        <span className="flex flex-1 flex-col">
          <span className="text-mini font-bold tracking-widest">YOUR TAGLINE</span>
          <b>{badges.tagline ?? "None"}</b>
        </span>
        <Link to={TAGLINE_PATH} className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-ink no-underline ring-2 ring-ink">
          Change
        </Link>
      </div>
      <Segmented
        label="Show badges"
        options={[
          { id: "all", label: "All" },
          { id: "earned", label: "Earned" },
          { id: "locked", label: "To unlock" },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {filter !== "locked" && (
        <section aria-label="Earned badges" className="flex flex-col gap-1.5">
          <h2 className="m-0 text-mini font-bold tracking-widest">EARNED · {badges.earned.length}</h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0">
            {badges.earned.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-tab bg-mint-pale px-2.5 py-2 text-sm">
                <span className="text-green-deep">
                  <TrophyIcon />
                </span>
                <span className="flex min-w-0 flex-col">
                  <b className="truncate">{b.name}</b>
                  <span className="text-mini text-muted">{b.earnedOn === null ? "Earned" : formatPlayerDate(b.earnedOn)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {filter !== "earned" && (
        <section aria-label="Badges to unlock" className="flex flex-col gap-1.5">
          <h2 className="m-0 text-mini font-bold tracking-widest">CLOSEST TO UNLOCK · {badges.locked.length}</h2>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {badges.locked.map((b) => (
              <li key={b.id} className="flex flex-col gap-1 rounded-tab bg-card px-3 py-2 text-sm shadow-icon-button">
                <span className="flex items-center gap-2">
                  <span className="text-muted">
                    <LockIcon size={15} />
                  </span>
                  <b className="flex-1">{b.name}</b>
                  <span className="text-xs tabular-nums">
                    {b.progress}/{b.goal}
                  </span>
                </span>
                <span className="text-xs text-muted">{b.howToUnlock}</span>
                <progress className="sr-only" max={b.goal} value={b.progress}>
                  {b.progress} of {b.goal}
                </progress>
                <ProgressLine value={b.progress} max={b.goal} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Ten-step bar (no inline widths outside the design system). */
function ProgressLine({ value, max }: { value: number; max: number }) {
  const filled = Math.round((value / max) * 10);
  return (
    <span aria-hidden="true" className="flex h-1.5 gap-0.5">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={`flex-1 rounded-full ${i < filled ? "bg-amber" : "bg-line"}`} />
      ))}
    </span>
  );
}

/** Choose your tagline (prototype Y3B): one earned badge shown under your name everywhere, or none. */
export function TaglineScreen() {
  const badges = useLoad(badgesApi.get);
  const [saving, setSaving] = useState(false);
  const choose = async (badgeId: string | null) => {
    setSaving(true);
    const next = await badgesApi.setTagline(badgeId).catch(() => null);
    setSaving(false);
    if (next !== null) badges.replace(next);
  };
  return (
    <SubScreen title="Choose your tagline">
      {badges.state.status !== "ready" ? (
        <LoadingLine failed={badges.state.status === "failed"} what="your badges" />
      ) : (
        <TaglineChoices badges={badges.state.data} saving={saving} onChoose={(id) => void choose(id)} />
      )}
    </SubScreen>
  );
}

function TaglineChoices({ badges, saving, onChoose }: { badges: Badges; saving: boolean; onChoose: (badgeId: string | null) => void }) {
  return (
    <>
      <p className="m-0 text-sm">It shows under your name on your profile, Rank and in Face-Off.</p>
      <ul aria-label="Earned badges" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {[{ id: null, name: "No tagline" }, ...badges.earned].map((b) => {
          const on = b.id === badges.taglineBadgeId;
          return (
            <li key={b.id ?? "none"}>
              <button type="button" aria-pressed={on} disabled={saving} onClick={() => onChoose(b.id)} className={`flex min-h-12 w-full items-center gap-2 rounded-tab px-3 text-left text-sm font-bold shadow-icon-button ${on ? "bg-ink text-card" : "bg-card"}`}>
                <span className="flex-1">{b.name}</span>
                {on && <CheckIcon size={16} />}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
