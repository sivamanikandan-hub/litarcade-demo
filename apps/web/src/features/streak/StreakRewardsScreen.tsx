import { useNavigate } from "react-router";
import { BackTopBar, CheckIcon, FlameIcon, LockIcon } from "../../design-system";
import { formatNumber } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { getStreakRoad, type StreakRoad } from "./streakApi";

/** Streak rewards (prototype T6): every chest and streak badge of the first year, and how far away it is. */
export function StreakRewardsScreen() {
  const navigate = useNavigate();
  const road = useLoad(getStreakRoad);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Streak rewards" onBack={() => navigate(-1)} />
      <main className="flex flex-col gap-1.5 px-4 pt-3 pb-6">
        {road.state.status === "loading" && <p className="text-muted">Loading…</p>}
        {road.state.status === "failed" && <p>We couldn't load your streak rewards.</p>}
        {road.state.status === "ready" && <RewardList road={road.state.data} />}
      </main>
    </div>
  );
}

function RewardList({ road }: { road: StreakRoad }) {
  /** Rewards follow the current streak day (Jan, 14 Dec 2026), so "reached" means on this streak. */
  const nextDay = road.rewards.find((r) => r.day > road.currentDays)?.day;
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {road.rewards.map(({ day, amount, badge }) => {
          const done = day <= road.currentDays;
          const next = day === nextDay;
          return (
            <li key={day} className={`flex min-h-11 items-center gap-2.5 rounded-tab px-3 py-2 text-sm shadow-icon-button ${done ? "bg-mint-pale" : "bg-card"} ${next ? "ring-2 ring-ink" : ""}`}>
              <span className={done ? "text-green-deep" : next ? "text-kyn-red" : "text-muted"}>{done ? <CheckIcon size={16} /> : next ? <FlameIcon size={16} /> : <LockIcon size={16} />}</span>
              <b className="flex-1">
                {day} days{badge !== null && ` · ${badge}`}
              </b>
              <span className="text-xs">{next ? <b>{day - road.currentDays === 1 ? "1 day" : `${day - road.currentDays} days`} to go</b> : amount > 0 ? `${formatNumber(amount)} LC chest` : "badge only"}</span>
            </li>
          );
        })}
      </ul>
      <p className="m-0 mt-1 text-sm text-muted">Chest days on your streak road. Every streak day also pays a 20 LC bonus (40 from day 30, 45 from day 100), on top of the coins each daily game pays.</p>
    </>
  );
}
