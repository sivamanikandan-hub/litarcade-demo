import { useNavigate } from "react-router";
import { ArrowIcon, BackTopBar, CheckIcon, FlameIcon, GiftIcon, IconButton, ListRow, ShareIcon, ShieldIcon, Sunburst, TrophyIcon } from "../../design-system";
import { formatNumber, formatPlayerDate } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { shareText } from "../../games/shared/share";
import { CoinCard } from "../coins/CoinCard";
import { getStreakRoad, type StreakRoad } from "./streakApi";

export const STREAK_PATH = "/streak";
export const STREAK_REWARDS_PATH = "/streak/rewards";

/**
 * Your streak (prototype T1): the streak, the next chest, the streak road around today,
 * rewards waiting to be claimed, and big days ahead. Rewards follow the streak day and
 * never reset at month end (Jan, 14 Dec 2026).
 */
export function StreakScreen() {
  const navigate = useNavigate();
  const road = useLoad(getStreakRoad);
  const days = road.state.status === "ready" ? road.state.data.currentDays : 0;
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar
        title="Your streak"
        onBack={() => navigate(-1)}
        actions={
          <IconButton label="Share streak" onClick={() => void shareText(`I'm on a ${days}-day streak on Lit Arcade. Play any 3 games a day with me!`)}>
            <ShareIcon />
          </IconButton>
        }
      />
      <main className="flex flex-col gap-2.5 px-4 pt-3 pb-6">
        {road.state.status === "loading" && <p className="text-muted">Loading…</p>}
        {road.state.status === "failed" && <p>We couldn't load your streak.</p>}
        {road.state.status === "ready" && <StreakRoadBody road={road.state.data} />}
      </main>
    </div>
  );
}

function StreakRoadBody({ road }: { road: StreakRoad }) {
  return (
    <>
      <Sunburst>
        <div className="flex flex-col gap-2 p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-card text-kyn-red ring-2 ring-ink">
              <FlameIcon size={30} />
            </span>
            <span className="flex flex-col">
              <b className="text-big leading-none">{road.currentDays}</b>
              <span className="text-sm font-bold">day streak · best {road.bestDays}</span>
            </span>
          </div>
          {road.nextChest !== null && (
            <div className="rounded-card bg-card px-3 py-2 ring-2 ring-ink">
              <div className="flex justify-between text-xs font-bold">
                <span>Next: {road.nextChest.day} days</span>
                <span>
                  {road.nextChest.daysToGo} {road.nextChest.daysToGo === 1 ? "day" : "days"} to go
                </span>
              </div>
              <ProgressBar value={road.currentDays} max={road.nextChest.day} label="Progress to the next chest" />
              <span className="text-xs font-semibold">
                {formatNumber(road.nextChest.amount)} LC chest{road.nextChest.badge !== null && ` · ${road.nextChest.badge} badge`}
              </span>
            </div>
          )}
        </div>
      </Sunburst>
      {!road.countedToday && (
        <p className="m-0 rounded-card bg-cream px-3.5 py-2.5 text-sm font-semibold">
          Play {road.gamesNeeded - road.gamesToday} more {road.gamesNeeded - road.gamesToday === 1 ? "game" : "games"} today to reach day {road.todayDay}. Any game counts, finished or not.
        </p>
      )}
      <CoinCard onlyWhenWaiting />
      <section className="flex flex-col gap-2 rounded-hero bg-card p-3 shadow-card ring-2 ring-ink">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-title font-extrabold">Streak road</h2>
          <span className="rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">TODAY IS DAY {road.todayDay}</span>
        </div>
        <p className="m-0 text-sm text-muted">
          {road.startedOn !== null && `Started ${formatPlayerDate(road.startedOn)}. `}Rewards follow your streak day and never reset at month end.
        </p>
        <ol aria-label="Streak road" className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
          {road.road.map((cell) => (
            <RoadCell key={cell.day} cell={cell} />
          ))}
        </ol>
        <div className="flex items-center justify-between rounded-tab bg-cream px-3 py-2 text-sm">
          <span>
            <b>{formatNumber(road.earnedThisStreak)} LC</b> on this streak
          </span>
          <span className="text-xs text-muted">Big days ahead</span>
        </div>
        <ul aria-label="Big days ahead" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {road.bigDays.map((day) => (
            <li key={day} className="flex items-center gap-1 rounded-full bg-gold-light px-2.5 py-1 text-xs font-bold ring-2 ring-ink">
              <GiftIcon size={13} /> Day {day}
            </li>
          ))}
        </ul>
      </section>
      <ListRow icon={<ShieldIcon />} label="Streak restores" detail="If you miss a day: 1 free every 30 days, then 450 LC, then 900 LC." end={<span className="text-xs">{road.freeRestoresLeft} free left</span>} />
      <ListRow to={STREAK_REWARDS_PATH} icon={<TrophyIcon />} label="Streak rewards" end={<ArrowIcon />} />
    </>
  );
}

const CELL_TONES = {
  collected: "bg-mint-light",
  waiting: "bg-gold-light ring-2 ring-ink",
  today: "bg-amber ring-2 ring-ink",
  ahead: "bg-card ring-1 ring-line",
} as const;

/** A thin bar for "how far to the next chest". */
function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const steps = Array.from({ length: max }, (_, i) => i < value);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="mt-1 flex h-2 gap-px overflow-hidden rounded-full bg-line">
      {steps.map((filled, i) => (
        <span key={i} className={`flex-1 ${filled ? "bg-amber" : "bg-card"}`} />
      ))}
    </div>
  );
}

function RoadCell({ cell }: { cell: StreakRoad["road"][number] }) {
  const label = `Day ${cell.day}, ${formatNumber(cell.amount)} LC${cell.chest ? " with a chest" : ""}, ${cell.status === "waiting" ? "ready to collect" : cell.status}`;
  return (
    <li aria-label={label} className={`relative flex aspect-square flex-col justify-between rounded-tab p-1 ${cell.chest && cell.status === "ahead" ? "bg-gold-light ring-2 ring-ink" : CELL_TONES[cell.status]}`}>
      <span className="text-tiny font-bold text-muted">{cell.day}</span>
      <span className="flex justify-center">{cell.chest ? <GiftIcon size={14} /> : cell.status === "today" ? <FlameIcon size={14} /> : null}</span>
      <b className="text-center text-mini">{cell.status === "today" ? "Today" : formatNumber(cell.amount)}</b>
      {cell.status === "collected" && (
        <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-green-deep text-card">
          <CheckIcon size={10} />
        </span>
      )}
    </li>
  );
}
