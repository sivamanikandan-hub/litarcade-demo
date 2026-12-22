import { dailyStreakReward, streakChest } from "./coinRules.js";

/**
 * Streak badges on the streak road (prototype T6). PROPOSED: badge names and the 28-badge
 * launch list still wait for Jan (rules spec, decision #19). Coin amounts come from coinRules.
 */
export const STREAK_BADGES: readonly { readonly day: number; readonly badge: string }[] = [
  { day: 3, badge: "Spark" },
  { day: 7, badge: "Kindle" },
  { day: 14, badge: "Wordsmith" },
  { day: 30, badge: "Blaze" },
  { day: 50, badge: "Inferno" },
  { day: 100, badge: "Eternal Flame" },
];

/** Days shown as "big days ahead": the large chests of the first year. */
export const BIG_DAYS: readonly number[] = [14, 21, 30, 50, 100, 150, 200, 250, 300, 365];

export function streakBadge(day: number): string | null {
  return STREAK_BADGES.find((b) => b.day === day)?.badge ?? null;
}

/** What one streak day pays: the daily reward plus that day's chest, if any. */
export function streakDayPay(day: number): { daily: number; chest: number; total: number } {
  const daily = dailyStreakReward(day);
  const chest = streakChest(day);
  return { daily, chest, total: daily + chest };
}

/** The next day after `day` with a chest, searching at most a year ahead. */
export function nextChestDay(day: number): number | null {
  for (let d = day + 1; d <= day + 366; d++) if (streakChest(d) > 0) return d;
  return null;
}

/** Every chest of the first year, for the streak rewards list (prototype T6). */
export function firstYearChests(): { day: number; amount: number; badge: string | null }[] {
  const days: number[] = [];
  for (let d = 1; d <= 365; d++) if (streakChest(d) > 0 || streakBadge(d) !== null) days.push(d);
  return days.map((day) => ({ day, amount: streakChest(day), badge: streakBadge(day) }));
}
