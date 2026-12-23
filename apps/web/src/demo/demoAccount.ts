import { dailyStreakReward, gameReward, streakChest, YEARLY_EARNING_CAP, type GameEnding } from "../../../../shared/coins/coinRules";
import { dayBefore } from "../../../../shared/lib/istDate";
import { findLook, LOOKS } from "../../../../shared/looks/lookCatalog";
import type { DemoState, DemoStreakReward } from "./demoState";

/**
 * DEMO BUILD ONLY. Streak, Lit Coins and the store for the sample player, with the same
 * rules as the server (amounts from shared/coins/coinRules.ts, looks from shared/looks/).
 */

/** Streak rule (Jan, 15 Dec 2026): a day counts once 3 different games are opened that IST day. */
export const GAMES_FOR_A_STREAK_DAY = 3;

/** Records a first open. The third different game of the day counts the streak day and adds its streak road rewards. */
export function countGameOpened(state: DemoState, gameId: string, today: string): DemoState {
  const opened = state.openedByDate[today] ?? [];
  if (opened.includes(gameId)) return state;
  const nowOpened = [...opened, gameId];
  state = { ...state, openedByDate: { ...state.openedByDate, [today]: nowOpened } };
  if (nowOpened.length < GAMES_FOR_A_STREAK_DAY || state.streak.lastCountedDate === today) return state;

  const currentDays = state.streak.lastCountedDate === dayBefore(today) ? state.streak.currentDays + 1 : 1;
  const rewards: DemoStreakReward[] = [{ date: today, streakDay: currentDays, kind: "daily", amount: dailyStreakReward(currentDays), claimed: false }];
  const chest = streakChest(currentDays);
  if (chest > 0) rewards.push({ date: today, streakDay: currentDays, kind: "chest", amount: chest, claimed: false });
  return {
    ...state,
    streak: { currentDays, bestDays: Math.max(state.streak.bestDays, currentDays), lastCountedDate: today },
    streakRewards: [...state.streakRewards, ...rewards],
  };
}

/** The streak as players see it: 0 once a whole day has been missed. */
export function streakView(state: DemoState, today: string) {
  const { currentDays, bestDays, lastCountedDate } = state.streak;
  const alive = lastCountedDate === today || lastCountedDate === dayBefore(today);
  return { currentDays: alive ? currentDays : 0, bestDays, lastPlayDate: lastCountedDate };
}

export function coinBalance(state: DemoState): number {
  return state.coinLedger.reduce((sum, row) => sum + row.amount, 0);
}

export function coinSummary(state: DemoState) {
  const earnedThisYear = earnedSoFar(state);
  return {
    balance: coinBalance(state),
    earnedThisYear,
    yearlyCap: YEARLY_EARNING_CAP,
    unclaimed: state.streakRewards.filter((r) => !r.claimed).map(({ date, streakDay, kind, amount }) => ({ date, streakDay, kind, amount })),
  };
}

/** Coins earned so far (spending doesn't count), for the yearly cap. */
function earnedSoFar(state: DemoState): number {
  return state.coinLedger.filter((row) => row.amount > 0).reduce((sum, row) => sum + row.amount, 0);
}

/**
 * Pays a daily game that just ended: 10 LC unsolved, 20 LC solved, nothing for giving up.
 * The ledger line's id is the play's puzzle id, so one play can never be paid twice, and the
 * yearly cap trims the last payment instead of going over.
 */
export function payForGame(state: DemoState, puzzleId: string, ending: GameEnding): DemoState {
  const requestId = `game:${puzzleId}`;
  if (state.coinLedger.some((row) => row.requestId === requestId)) return state;
  const amount = Math.min(gameReward(ending), Math.max(0, YEARLY_EARNING_CAP - earnedSoFar(state)));
  if (amount === 0) return state;
  return { ...state, coinLedger: [...state.coinLedger, { amount, reason: ending.solved ? "game_solved" : "game_finished", requestId }] };
}

/** Pays every waiting streak road reward once. */
export function claimStreakRewards(state: DemoState): { state: DemoState; paid: number } {
  const waiting = state.streakRewards.filter((r) => !r.claimed);
  const paid = waiting.reduce((sum, r) => sum + r.amount, 0);
  if (paid === 0) return { state, paid };
  return {
    paid,
    state: {
      ...state,
      coinLedger: [...state.coinLedger, ...waiting.map((r) => ({ amount: r.amount, reason: "streak_reward", requestId: `streak:${r.streakDay}:${r.kind}` }))],
      streakRewards: state.streakRewards.map((r) => ({ ...r, claimed: true })),
    },
  };
}

/** Looks the player has: free ones, ones their best streak unlocked, and ones they bought. */
function ownedLookIds(state: DemoState): Set<string> {
  const owned = new Set(state.ownedLooks);
  for (const look of LOOKS) {
    if (look.price === null || (look.streakDays !== null && state.streak.bestDays >= look.streakDays)) owned.add(look.id);
  }
  return owned;
}

export function storeView(state: DemoState) {
  const owned = ownedLookIds(state);
  return {
    balance: coinBalance(state),
    bestStreakDays: state.streak.bestDays,
    current: state.currentLook,
    looks: LOOKS.map((look) => ({ ...look, owned: owned.has(look.id) })),
  };
}

export type BuyOutcome = "bought" | "unknown_look" | "already_owned" | "not_for_sale" | "not_enough_coins";

/** Buys one look at the catalogue price. Purchases are final. */
export function buyLook(state: DemoState, lookId: string): { state: DemoState; outcome: BuyOutcome } {
  const look = findLook(lookId);
  if (look === null) return { state, outcome: "unknown_look" };
  if (look.price === null) return { state, outcome: "not_for_sale" };
  if (ownedLookIds(state).has(look.id)) return { state, outcome: "already_owned" };
  if (coinBalance(state) < look.price) return { state, outcome: "not_enough_coins" };
  return {
    outcome: "bought",
    state: {
      ...state,
      coinLedger: [...state.coinLedger, { amount: -look.price, reason: "store_purchase", requestId: `store:${look.id}` }],
      ownedLooks: [...state.ownedLooks, look.id],
    },
  };
}

/** Wears an owned avatar, pose and background. A pose must belong to the avatar worn. */
export function chooseLook(state: DemoState, choice: DemoState["currentLook"]): DemoState | null {
  const owned = ownedLookIds(state);
  const avatar = findLook(choice.avatarId);
  const background = findLook(choice.backgroundId);
  const pose = choice.poseId === null ? null : findLook(choice.poseId);
  const valid =
    avatar?.kind === "avatar" && owned.has(avatar.id) &&
    background?.kind === "background" && owned.has(background.id) &&
    (choice.poseId === null || (pose?.kind === "pose" && owned.has(pose.id) && pose.avatarId === avatar.id));
  return valid ? { ...state, currentLook: choice } : null;
}
