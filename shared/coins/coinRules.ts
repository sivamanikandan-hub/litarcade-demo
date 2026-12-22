/**
 * Every Lit Coin amount in one place, so changing the economy is a one-file change.
 * 100 LC = Rs 1 (Jan, 9 Dec 2026). Coins come only from habits, never from game points (Jan, 11 Dec).
 */

/** Paid once, the first time a player opens Lit Arcade (live rule, kept by Jan 12 Dec). */
export const WELCOME_COINS = 50;

/**
 * The most a player can earn in 12 months from the day they joined, all ways together
 * (Jan, 12 Dec 2026: "earn up to Rs 1,000"). Spending does not give room back.
 */
export const YEARLY_EARNING_CAP = 100_000;

/**
 * Streak road (amounts decided by Jan, 15 Dec 2026): every streak day pays
 * a daily reward, and some days add a chest. Counted by streak day, never reset monthly.
 */
export function dailyStreakReward(streakDay: number): number {
  if (streakDay >= 100) return 175;
  if (streakDay >= 30) return 150;
  return 100;
}

const CHESTS: Readonly<Record<number, number>> = {
  7: 300,
  14: 500,
  21: 500,
  30: 1_000,
  50: 1_500,
  100: 3_000,
  150: 3_000,
  200: 4_000,
  250: 4_000,
  300: 4_000,
  365: 6_000,
};

/** The chest for a streak day, or 0. After the first year: 4,000 every 50 days, 6,000 every 365. */
export function streakChest(streakDay: number): number {
  if (streakDay <= 365) return CHESTS[streakDay] ?? 0;
  if (streakDay % 365 === 0) return 6_000;
  if (streakDay % 50 === 0) return 4_000;
  return 0;
}
