/**
 * Every Lit Coin amount in one place, so changing the economy is a one-file change.
 * 100 LC = Rs 1 (Jan, 9 Dec 2026). Every daily game pays when it ends, and the streak pays on top
 * (Jan, 23 Dec 2026: "all 8 games will have coins rewards and streak will have additional").
 * Game points (scores) never turn into coins: only finishing or solving counts.
 */

/** Paid once, the first time a player opens Lit Arcade (live rule, kept by Jan 12 Dec). */
export const WELCOME_COINS = 50;

/**
 * The most a player can earn in 12 months from the day they joined, all ways together
 * (Jan, 12 Dec 2026: "earn up to Rs 1,000"). Spending does not give room back.
 */
export const YEARLY_EARNING_CAP = 100_000;

/** How a daily game ended, as the server recorded it. */
export interface GameEnding {
  readonly endReason: "completed" | "gave_up";
  readonly solved: boolean;
}

/** Paid when a daily game ends unsolved: out of guesses or out of time (Jan, 23 Dec 2026). */
export const GAME_FINISHED_COINS = 10;
/** Paid when a daily game is solved: skill pays a bit more (Jan, 23 Dec 2026, "Pay more for solving"). */
export const GAME_SOLVED_COINS = 20;

/**
 * Coins for one daily game. Giving up or closing the game pays nothing. Each game pays once per
 * IST day: the caller pays at most once per play (one ledger line per play). Face-Off, duels and
 * season games never use this.
 */
export function gameReward(ending: GameEnding): number {
  if (ending.endReason === "gave_up") return 0;
  return ending.solved ? GAME_SOLVED_COINS : GAME_FINISHED_COINS;
}

/**
 * Streak bonus, on top of game coins (Jan, 23 Dec 2026; replaces the 15 Dec amounts): every
 * streak day pays a bonus, and some days add a chest. Counted by streak day, never reset monthly.
 */
export function dailyStreakReward(streakDay: number): number {
  if (streakDay >= 100) return 45;
  if (streakDay >= 30) return 40;
  return 20;
}

/** Chest amounts keep a perfect year at the 100,000 LC cap together with game coins (23 Dec 2026). */
const CHESTS: Readonly<Record<number, number>> = {
  7: 200,
  14: 300,
  21: 300,
  30: 500,
  50: 1_000,
  100: 1_500,
  150: 1_500,
  200: 2_000,
  250: 2_000,
  300: 2_000,
  365: 2_700,
};

/** The chest for a streak day, or 0. After the first year: 2,000 every 50 days, 2,700 every 365. */
export function streakChest(streakDay: number): number {
  if (streakDay <= 365) return CHESTS[streakDay] ?? 0;
  if (streakDay % 365 === 0) return 2_700;
  if (streakDay % 50 === 0) return 2_000;
  return 0;
}
