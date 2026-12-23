import { badgesView, friendsView, milestonesView } from "./demoYou";
import { GAME_IDS } from "../../../../shared/games/gameIds";
import { dayBefore } from "../../../../shared/lib/istDate";
import { coinBalance, streakView } from "./demoAccount";
import { CHAT_EMOJIS, CHAT_PRESETS, CHAT_STICKERS, SAMPLE_EVENTS, SAMPLE_PLAYERS, SAMPLE_ROOMS } from "./sampleWorld";
import { DEMO_PLAYER, type DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. Home, Rank, Chat and You data for the sample player, mixing their real
 * demo plays with the sample world. Each function returns exactly what the matching
 * `/api/...` endpoint returns (see docs/api-contract.md, "Proposed for the full design").
 */

/** Points the player made today: the sum of their ended games' scores. */
export function pointsToday(state: DemoState, today: string): number {
  return state.plays.filter((p) => p.puzzleId.endsWith(today) && p.status === "ended").reduce((sum, p) => sum + (p.score ?? 0), 0);
}

/** The sample player's week before today (so the week board has a believable start). */
const MY_WEEK_BEFORE_TODAY = 1_540;

export function playedGameIds(state: DemoState, today: string): string[] {
  return GAME_IDS.filter((id) => state.plays.some((p) => p.puzzleId === `${id}-${today}` && p.status === "ended"));
}

function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

export function homeView(state: DemoState, today: string) {
  const rows = rankRows(state, today, "today", "global");
  const place = rows.find((r) => r.isMe)?.place ?? 0;
  // Everyone starts the day on 0 points with you last, so the places you climbed today = last place - now.
  const climbedToday = place === 0 ? 0 : rows.length - place;
  return {
    date: today,
    playingNow: SAMPLE_PLAYERS.slice(0, 3).map(({ name, avatarId }) => ({ name, avatarId })),
    activity: ["NishaK just played StackD", "One more game moves you up a place", "ArunK kept a 21-day streak"],
    playedGameIds: playedGameIds(state, today),
    rankToday: { place, scope: "Global", change: climbedToday },
    events: SAMPLE_EVENTS.map(({ daysFromToday, ...event }) => ({ ...event, date: addDays(today, daysFromToday) })),
  };
}

export type RankPeriod = "today" | "week";

/** Scopes a player can rank in: everyone or friends. No KYN tribes in the demo (Jan, 22 Dec 2026). */
export function rankScopes() {
  return [
    { id: "global", label: "Global" },
    { id: "friends", label: "Friends" },
  ];
}

function rankRows(state: DemoState, today: string, period: RankPeriod, scope: string) {
  const playedToday = pointsToday(state, today);
  const before = placesBy(state, today, period, scope, period === "today" ? 0 : MY_WEEK_BEFORE_TODAY);
  const now = placesBy(state, today, period, scope, (period === "today" ? 0 : MY_WEEK_BEFORE_TODAY) + playedToday);
  // Places moved because of the games you played today: you climb, the players you passed drop.
  return now.map((row) => ({ ...row, change: (before.find((b) => b.isMe === row.isMe && b.name === row.name)?.place ?? row.place) - row.place }));
}

function placesBy(state: DemoState, today: string, period: RankPeriod, scope: string, mine: number) {
  const others = SAMPLE_PLAYERS.filter((p) => (scope === "friends" ? p.friend : true));
  const rows = [
    ...others.map((p) => ({ name: p.name, avatarId: p.avatarId, poseId: p.poseId, streakDays: p.streakDays, points: period === "today" ? p.today : p.week, isMe: false })),
    { name: state.displayName ?? DEMO_PLAYER.name, avatarId: state.currentLook.avatarId, poseId: state.currentLook.poseId, streakDays: streakView(state, today).currentDays, points: mine, isMe: true },
  ];
  rows.sort((a, b) => b.points - a.points || Number(a.isMe) - Number(b.isMe));
  return rows.map((row, index) => ({ place: index + 1, ...row }));
}

export function rankView(state: DemoState, today: string, period: RankPeriod, scope: string) {
  const rows = rankRows(state, today, period, scope);
  const me = rows.find((r) => r.isMe);
  const ahead = me === undefined ? undefined : rows[me.place - 2];
  return {
    period,
    scope,
    scopes: rankScopes(),
    lastWeeksChamp: period === "week" ? { name: "NishaK", points: 6_240 } : null,
    weeklyRewards: period === "week" ? ["1st: Weekly Champ badge", "Top 10 badge"] : [],
    rows,
    nudge: me === undefined || ahead === undefined ? null : { gap: ahead.points - me.points + 1, name: ahead.name, place: ahead.place },
  };
}

/** Chat rooms: spoiler rooms open only after the player finishes that game today. */
export function chatRooms(state: DemoState, today: string) {
  const played = new Set(playedGameIds(state, today));
  return SAMPLE_ROOMS.map((room) => {
    const sent = (state.chatSent ?? []).filter((m) => m.roomId === room.id);
    const last = sent.at(-1)?.text ?? room.messages.at(-1)?.text ?? "";
    const lastFrom = sent.length > 0 ? "You" : (room.messages.at(-1)?.from ?? "");
    return { id: room.id, name: room.name, kind: room.kind, locked: room.unlockGameId !== null && !played.has(room.unlockGameId), lastLine: `${lastFrom}: ${last}`, unread: room.kind === "lounge" ? 4 : 0 };
  });
}

export function chatRoom(state: DemoState, today: string, roomId: string, nowUs: number) {
  const room = SAMPLE_ROOMS.find((r) => r.id === roomId);
  const summary = chatRooms(state, today).find((r) => r.id === roomId);
  if (room === undefined || summary === undefined || summary.locked) return null;
  const sample = room.messages.map((m, i) => ({ id: `${room.id}-${i}`, from: m.from, mine: false, text: m.text, atMs: nowUs / 1000 - m.minutesAgo * 60_000 }));
  const sent = (state.chatSent ?? []).filter((m) => m.roomId === roomId).map((m, i) => ({ id: `mine-${i}`, from: state.displayName ?? DEMO_PLAYER.name, mine: true, text: m.text, atMs: m.atUs / 1000 }));
  return { id: room.id, name: room.name, messages: [...sample, ...sent], presets: CHAT_PRESETS, emojis: CHAT_EMOJIS, stickers: CHAT_STICKERS };
}

/** Only preset lines, emojis and stickers can be sent, so there is nothing to filter or report. */
export function sendChat(state: DemoState, roomId: string, text: string, nowUs: number): DemoState | null {
  const allowed: readonly string[] = [...CHAT_PRESETS, ...CHAT_EMOJIS, ...CHAT_STICKERS];
  if (!allowed.includes(text) || !SAMPLE_ROOMS.some((r) => r.id === roomId)) return null;
  return { ...state, chatSent: [...(state.chatSent ?? []), { roomId, text, atUs: nowUs }] };
}

export function youView(state: DemoState, today: string) {
  return {
    name: state.displayName ?? DEMO_PLAYER.name,
    kynHandle: "@asha.demo",
    tagline: badgesView(state).tagline,
    playingSince: "2026-03-01",
    look: state.currentLook,
    coins: coinBalance(state),
    streakDays: streakView(state, today).currentDays,
    badges: badgesView(state).earned.length,
    friends: friendsView(state).friends.length,
    milestones: { done: milestonesView().done.length, total: milestonesView().done.length + milestonesView().rows.length },
    emailAdded: state.emailAdded ?? false,
  };
}

const LEDGER_LABELS: Record<string, string> = {
  welcome: "Welcome to Lit Arcade",
  demo_sample: "Demo starting coins",
  streak_reward: "Streak road reward",
  game_finished: "Daily game finished",
  game_solved: "Daily game solved",
  store_purchase: "Lit Coin store",
  email_added: "Email added",
};

/** Lit Coin history, newest first, labelled for players. */
export function coinHistory(state: DemoState, today: string) {
  return {
    balance: coinBalance(state),
    rows: state.coinLedger
      .map((row, index) => ({ id: `${index}`, label: LEDGER_LABELS[row.reason] ?? row.reason, amount: row.amount, date: index < 2 ? dayBefore(dayBefore(today)) : today }))
      .reverse(),
  };
}

export type PodiumScope = "friends" | "lit_arcade" | "global";

/** Same numbers every time for one game and player, so a board doesn't jump around. */
function sampleGameScore(gameId: string, name: string, index: number) {
  const seed = [...`${gameId}${name}`].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 100_003, 7);
  return { score: 30 + (seed % 70) - index * 2, durationMs: 45_000 + (seed % 90_000) + 0.317 * index };
}

/**
 * Today's board for one game, as the result podium shows it (prototype S4B/S4C): top 3 with
 * their poses, and the player's own place. Friends, Lit Arcade players, or everyone.
 */
export function gamePodium(state: DemoState, today: string, gameId: string, scope: PodiumScope) {
  const mine = state.plays.find((p) => p.puzzleId === `${gameId}-${today}` && p.status === "ended");
  const others = SAMPLE_PLAYERS.filter((p) => (scope === "friends" ? p.friend : true));
  const rows = [
    ...others.map((p, i) => ({ name: p.name, avatarId: p.avatarId, poseId: p.poseId, streakDays: p.streakDays, ...sampleGameScore(gameId, p.name, i), isMe: false })),
    ...(mine === undefined
      ? []
      : [{ name: state.displayName ?? DEMO_PLAYER.name, avatarId: state.currentLook.avatarId, poseId: state.currentLook.poseId, streakDays: streakView(state, today).currentDays, score: mine.score ?? 0, durationMs: (mine.durationUs ?? 0) / 1000, isMe: true }]),
  ];
  rows.sort((a, b) => b.score - a.score || a.durationMs - b.durationMs);
  const ranked = rows.map((row, index) => ({ place: index + 1, ...row }));
  // Bigger boards for the wider scopes: the sample world is small, so "everyone" adds unseen players above.
  const extraAbove = scope === "global" ? 1_180 : scope === "lit_arcade" ? 36 : 0;
  const me = ranked.find((r) => r.isMe);
  return {
    scope,
    top: ranked.slice(0, 3),
    // Everyone on this board in order, short form (the "Friends today" strip in a game).
    board: ranked.slice(0, 10).map(({ place, name, avatarId, isMe }) => ({ place, name, avatarId, isMe })),
    myPlace: me === undefined ? null : me.place + (me.place > 3 ? extraAbove : 0),
    total: ranked.length + extraAbove,
    today: { playedGameIds: playedGameIds(state, today), played: playedGameIds(state, today).length, streakDays: streakView(state, today).currentDays, streakCountedToday: state.streak.lastCountedDate === today },
  };
}
