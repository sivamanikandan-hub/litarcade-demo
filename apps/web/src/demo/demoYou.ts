import { BADGES, findBadge } from "../../../../shared/badges/badgeCatalog";
import { GAMES_INFO } from "../games/gameInfo";
import { SAMPLE_PLAYERS } from "./sampleWorld";
import { newDemoState, type DemoSettings, type DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. The rest of the You tab for the sample player: badges and tagline
 * (prototype Y3, Y3B, Y4), milestones (Y5), friends by link only (Y6, Y6C), a friend's
 * profile (Y1D, Y1F), settings (Y7), delete data (Y8), game stats and
 * Face-Off history. Counts are sample numbers; badge names are PROPOSED (shared/badges/).
 */

/** Sample badges already earned, with the day earned (Y3). */
const SAMPLE_EARNED: Readonly<Record<string, string>> = {
  weekly_champ: "2026-12-14",
  duelist: "2026-12-11",
  kindle: "2026-12-08",
  full_house: "2026-12-06",
  two_shot: "2026-12-05",
  spark: "2026-12-04",
  sharp_eye: "2026-12-03",
  room_rookie: "2026-12-02",
  og_player: "2026-11-30",
  connector: "2026-11-28",
};

/** Sample progress on badges not earned yet. Streak badges use the real best streak. */
const SAMPLE_PROGRESS: Readonly<Record<string, number>> = { tower_boss: 430, regular: 64, podium_regular: 6, unbeaten: 2, squad_builder: 3, grid_master: 3, crossword_ace: 4 };

const DEFAULT_TAGLINE = "weekly_champ";
const DEFAULT_SETTINGS: DemoSettings = { streakReminder: true, whatsappReminders: false, sound: true };

export function badgesView(state: DemoState) {
  const best = state.streak.bestDays;
  const earned = BADGES.filter((b) => SAMPLE_EARNED[b.id] !== undefined || (b.group === "streak" && best >= b.goal)).map((b) => ({ ...b, earnedOn: SAMPLE_EARNED[b.id] ?? null }));
  const locked = BADGES.filter((b) => !earned.some((e) => e.id === b.id))
    .map((b) => ({ ...b, progress: Math.min(b.goal, b.group === "streak" ? best : (SAMPLE_PROGRESS[b.id] ?? 0)) }))
    .sort((a, b) => b.progress / b.goal - a.progress / a.goal);
  const taglineId = state.taglineBadgeId === undefined ? DEFAULT_TAGLINE : state.taglineBadgeId;
  return { total: BADGES.length, earned, locked, tagline: taglineId === null ? null : (findBadge(taglineId)?.name ?? null), taglineBadgeId: taglineId };
}

/** Only an earned badge can be the tagline; null clears it. */
export function setTagline(state: DemoState, badgeId: string | null): DemoState | null {
  if (badgeId !== null && !badgesView(state).earned.some((b) => b.id === badgeId)) return null;
  return { ...state, taglineBadgeId: badgeId };
}

export function milestonesView() {
  return {
    rows: [
      { id: "games", label: "Games played", value: 214, goal: 250, reward: "+300 LC" },
      { id: "words", label: "Words solved", value: 161, goal: 200, reward: "+250 LC" },
      { id: "face_off", label: "Face-Off wins", value: 10, goal: 25, reward: "Badge" },
      { id: "invites", label: "Friends invited", value: 3, goal: 5, reward: "100 to 500 LC per friend" },
    ],
    done: [{ id: "games_100", label: "100 games played" }],
  };
}

const friendTagline = (name: string) => ({ ArunK: "Tower Boss", MeeraJ: "Kindle", Sid: "Spark" })[name] ?? null;

export function friendsView(state: DemoState) {
  const removed = state.removedFriends ?? [];
  const friends = SAMPLE_PLAYERS.filter((p) => p.friend && !removed.includes(p.name)).map((p) => ({ name: p.name, avatarId: p.avatarId, streakDays: p.streakDays, tagline: friendTagline(p.name), noGamesYet: false }));
  return {
    inviteLink: "https://lit-arcade.example/f/DEMO-ASHA",
    invited: 3,
    inviteCap: 5,
    friends: [...friends, { name: "Kavya N", avatarId: null, streakDays: 0, tagline: null, noGamesYet: true }],
  };
}

/** Remove (they aren't told), block (they can't add you again) or report: all take them off your list. */
export function dropFriend(state: DemoState, name: string): DemoState | null {
  if (!SAMPLE_PLAYERS.some((p) => p.friend && p.name === name)) return null;
  return { ...state, removedFriends: [...(state.removedFriends ?? []), name] };
}

export function playerProfile(state: DemoState, name: string) {
  const player = SAMPLE_PLAYERS.find((p) => p.name === name);
  if (player === undefined) return null;
  // Streak badges they really reached, plus a few others, so a sample profile never contradicts itself.
  const others = BADGES.filter((b) => b.group !== "streak").slice(0, 3 + (player.streakDays % 7));
  const earned = [...BADGES.filter((b) => b.group === "streak" && player.streakDays >= b.goal), ...others].map((b) => b.name);
  return {
    name: player.name,
    avatarId: player.avatarId,
    poseId: player.poseId,
    tagline: friendTagline(player.name),
    playingSince: "2026-01-10",
    streakDays: player.streakDays,
    placeToday: SAMPLE_PLAYERS.indexOf(player) + 1,
    duelRecord: player.friend ? ([3, 4] as const) : null,
    isFriend: player.friend && !(state.removedFriends ?? []).includes(player.name),
    badges: { earned, total: BADGES.length },
  };
}

export function settingsView(state: DemoState) {
  return { displayName: state.displayName ?? "Asha", emailAdded: state.emailAdded ?? false, ...(state.settings ?? DEFAULT_SETTINGS) };
}

export function updateSettings(state: DemoState, change: Partial<DemoSettings>): DemoState {
  return { ...state, settings: { ...(state.settings ?? DEFAULT_SETTINGS), ...change } };
}

/** Delete Lit Arcade data (Y8): in the demo this starts a fresh sample player. */
export function deleteData(today: string): DemoState {
  return newDemoState(today);
}

export function gameStats(state: DemoState) {
  return {
    games: GAMES_INFO.map((game, i) => {
      const mine = state.plays.filter((p) => p.puzzleId.startsWith(`${game.id}-`) && p.status === "ended");
      return { gameId: game.id, played: 20 + i * 3 + mine.length, solved: 14 + i * 2 + mine.filter((p) => p.solved === true).length, bestTimeMs: 61_234 + i * 9_871 };
    }),
  };
}

export function faceOffHistory() {
  return {
    duels: { wins: 14, losses: 11 },
    matches: [
      { id: "h1", kind: "duel", gameId: "stackd", date: "2026-12-21", against: "ArunK", place: 1, players: 2 },
      { id: "h2", kind: "room", gameId: "kyndicto", date: "2026-12-20", against: null, place: 2, players: 5 },
      { id: "h3", kind: "room", gameId: "tile_match", date: "2026-12-18", against: null, place: 1, players: 4 },
      { id: "h4", kind: "duel", gameId: "sudoku", date: "2026-12-17", against: "MeeraJ", place: 2, players: 2 },
    ],
  };
}
