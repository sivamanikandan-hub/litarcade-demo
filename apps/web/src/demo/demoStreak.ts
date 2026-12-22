import { BIG_DAYS, firstYearChests, nextChestDay, streakBadge, streakDayPay } from "../../../../shared/coins/streakMilestones";
import { GAMES_FOR_A_STREAK_DAY, streakView } from "./demoAccount";
import type { DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. The streak road page (prototype T1, T6) for the sample player.
 * Answers GET /api/streak/road (Proposed in docs/api-contract.md).
 */

/** Restores are drawn but not built yet (Future): the demo shows the rule only. */
const SAMPLE_FREE_RESTORES_LEFT = 1;
const DAYS_BEHIND = 5;
const DAYS_AHEAD = 8;

function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export function streakRoadView(state: DemoState, today: string) {
  const { currentDays, bestDays } = streakView(state, today);
  const countedToday = state.streak.lastCountedDate === today;
  const todayDay = countedToday ? currentDays : currentDays + 1;
  const waitingDays = new Set(state.streakRewards.filter((r) => !r.claimed).map((r) => r.streakDay));
  const first = Math.max(1, todayDay - DAYS_BEHIND);

  const road = [];
  for (let day = first; day <= todayDay + DAYS_AHEAD; day++) {
    const status = waitingDays.has(day) ? "waiting" : day < todayDay || (day === todayDay && countedToday) ? "collected" : day === todayDay ? "today" : "ahead";
    road.push({ day, amount: streakDayPay(day).total, chest: streakDayPay(day).chest > 0, status });
  }
  let earnedThisStreak = 0;
  for (let day = 1; day <= currentDays; day++) earnedThisStreak += streakDayPay(day).total;
  const chestDay = nextChestDay(countedToday ? todayDay : todayDay - 1);

  return {
    currentDays,
    bestDays,
    todayDay,
    countedToday,
    gamesToday: Math.min((state.openedByDate[today] ?? []).length, GAMES_FOR_A_STREAK_DAY),
    gamesNeeded: GAMES_FOR_A_STREAK_DAY,
    startedOn: currentDays === 0 ? null : addDays(state.streak.lastCountedDate ?? today, 1 - currentDays),
    nextChest: chestDay === null ? null : { day: chestDay, amount: streakDayPay(chestDay).chest, daysToGo: chestDay - currentDays, badge: streakBadge(chestDay) },
    road,
    earnedThisStreak,
    bigDays: BIG_DAYS.filter((d) => d > currentDays).slice(0, 4),
    freeRestoresLeft: SAMPLE_FREE_RESTORES_LEFT,
    rewards: firstYearChests(),
  };
}
