import type { GameId } from "../../../../shared/games/gameIds";
import { SAMPLE_PLAYERS, type SamplePlayer } from "./sampleWorld";
import { newDemoState, DEMO_PLAYER, type DemoState } from "./demoState";

/**
 * DEMO BUILD ONLY. Face-Off rooms and 1 vs 1 duels for the design review, with SAMPLE
 * opponents (bots, labelled "Bot" on screen) who join, play and finish on a timer. The real Face-Off has real players only
 * (Face-Off repo rule: never bots or seat filling); nothing here goes to the real app.
 *
 * Placing follows docs/faceoff-scoring.md in the Face-Off repo in shape (positions only, no
 * scores shown; the match is the lowest total of round positions, then more 1sts, then the
 * last round). Each game's own checklist is Future: here a round is placed by solved, then
 * score, then time in 5-second steps.
 */

export type MatchKind = "room" | "duel";
export type MatchStatus = "waiting" | "lobby" | "playing" | "finished" | "declined";

export interface MatchSettings {
  readonly gameId: GameId;
  /** Rooms: number of rounds. Duels: best of this many. */
  readonly rounds: number;
  readonly roundSeconds: number;
  readonly maxPlayers: number;
  readonly visibility: "private" | "public";
}

interface Seat {
  readonly player: SamplePlayer | null; // null = you
  readonly isHost: boolean;
  /** When a sample player sits down (microseconds). You sit down at once. */
  readonly joinsAtUs: number;
}

/** How a sample opponent's round goes, fixed when the round starts. */
interface OpponentRound {
  readonly name: string;
  readonly solved: boolean;
  readonly score: number;
  /** Time they finish; Infinity = still playing when the round ends. */
  readonly finishMs: number;
}

export interface RoundPlace {
  readonly name: string;
  readonly isMe: boolean;
  readonly place: number;
  readonly solved: boolean;
  readonly durationMs: number | null;
}

export interface Match {
  readonly id: string;
  readonly kind: MatchKind;
  /** A duel with whoever is online, rather than a chosen friend. */
  readonly quickMatch: boolean;
  readonly code: string;
  readonly settings: MatchSettings;
  readonly createdAtUs: number;
  readonly seats: readonly Seat[];
  status: MatchStatus;
  currentRound: number;
  roundStartedAtUs: number | null;
  readonly opponents: Map<number, readonly OpponentRound[]>;
  readonly roundPlays: Map<number, DemoState>;
  readonly roundPlaces: RoundPlace[][];
}

/** Sample players accept a challenge or join a lobby after this long, one by one. */
const JOIN_GAP_US = 1_800_000;
const ACCEPT_AFTER_US = 3_000_000;
const TIME_STEP_MS = 5_000;
/** Sample head-to-head records for the duel list (prototype D1). */
const SAMPLE_RECORDS: Readonly<Record<string, readonly [number, number]>> = { ArunK: [4, 3], MeeraJ: [2, 2], Sid: [1, 0] };

export const ME = DEMO_PLAYER.name;

let nextId = 1;

/** The same seed always gives the same number in [0, 1), so a round replays the same way. */
function seeded(seed: string): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10_000) / 10_000;
}

function roomCode(id: number): string {
  const letters = "BCDFGHJKLMNPQRSTVWXZ";
  return Array.from({ length: 4 }, (_, i) => letters[Math.floor(seeded(`${id}:${i}`) * letters.length)]).join("");
}

function newMatch(kind: MatchKind, settings: MatchSettings, seats: Seat[], nowUs: number, { code, quickMatch = false }: { code?: string; quickMatch?: boolean } = {}): Match {
  const id = nextId++;
  return {
    id: `m${id}`,
    kind,
    quickMatch,
    code: code ?? roomCode(id),
    settings,
    createdAtUs: nowUs,
    seats,
    status: kind === "duel" ? "waiting" : "lobby",
    currentRound: 0,
    roundStartedAtUs: null,
    opponents: new Map(),
    roundPlays: new Map(),
    roundPlaces: [],
  };
}

/**
 * You host: sample friends join the lobby one by one until it is one short of full, so you can
 * try Start game. A 2-player room has no "one short", so its one friend joins and it starts.
 */
export function hostRoom(settings: MatchSettings, nowUs: number): Match {
  const others = SAMPLE_PLAYERS.slice(1, Math.max(settings.maxPlayers - 1, 2));
  return newMatch("room", settings, [{ player: null, isHost: true, joinsAtUs: nowUs }, ...others.map((player, i) => ({ player, isHost: false, joinsAtUs: nowUs + JOIN_GAP_US * (i + 1) }))], nowUs);
}

/** Public sample rooms for Find a game (prototype V4) and Join with a code (V3). */
export const PUBLIC_ROOMS = [
  { code: "BLZQ", host: "ArunK", name: "Arun's room", gameId: "stackd", seated: 2, maxPlayers: 4 },
  { code: "MJRS", host: "MeeraJ", name: "Meera's room", gameId: "stackd", seated: 3, maxPlayers: 4 },
  { code: "QZKB", host: "NishaK", name: "Word lovers quiz hour", gameId: "kyndicto", seated: 5, maxPlayers: 8 },
  { code: "VKTM", host: "VikramS", name: "Vikram's room", gameId: "tile_match", seated: 1, maxPlayers: 2 },
  { code: "TNSU", host: "TanviN", name: "Tanvi's room", gameId: "sudoku", seated: 2, maxPlayers: 4 },
] as const satisfies readonly { code: string; host: string; name: string; gameId: GameId; seated: number; maxPlayers: number }[];

export function joinRoom(code: string, nowUs: number): Match | null {
  const room = PUBLIC_ROOMS.find((r) => r.code === code.toUpperCase());
  if (room === undefined) return null;
  const host = SAMPLE_PLAYERS.find((p) => p.name === room.host);
  const rest = SAMPLE_PLAYERS.filter((p) => p.name !== room.host).slice(0, room.maxPlayers - 2);
  const seats: Seat[] = [
    ...(host === undefined ? [] : [{ player: host, isHost: true, joinsAtUs: nowUs }]),
    ...rest.slice(0, room.seated - 1).map((player) => ({ player, isHost: false, joinsAtUs: nowUs })),
    { player: null, isHost: false, joinsAtUs: nowUs },
    ...rest.slice(room.seated - 1).map((player, i) => ({ player, isHost: false, joinsAtUs: nowUs + JOIN_GAP_US * (i + 1) })),
  ];
  return newMatch("room", { gameId: room.gameId, rounds: 3, roundSeconds: 180, maxPlayers: room.maxPlayers, visibility: "public" }, seats, nowUs, { code: room.code });
}

/** A duel with a friend (accepts after a moment) or quick match (someone online is found). */
export function startDuel(settings: Omit<MatchSettings, "maxPlayers" | "visibility">, opponentName: string | null, nowUs: number): Match | null {
  const opponent = opponentName === null ? SAMPLE_PLAYERS[6] : SAMPLE_PLAYERS.find((p) => p.name === opponentName);
  if (opponent === undefined) return null;
  return newMatch("duel", { ...settings, maxPlayers: 2, visibility: "private" }, [{ player: null, isHost: true, joinsAtUs: nowUs }, { player: opponent, isHost: false, joinsAtUs: nowUs + ACCEPT_AFTER_US }], nowUs, { quickMatch: opponentName === null });
}

export function duelOpponents() {
  return SAMPLE_PLAYERS.filter((p) => p.friend).map((p, i) => ({
    name: p.name,
    avatarId: p.avatarId,
    streakDays: p.streakDays,
    online: i < 2,
    isBot: true,
    record: SAMPLE_RECORDS[p.name] ?? null,
  }));
}

function seated(match: Match, nowUs: number): Seat[] {
  return match.seats.filter((s) => s.joinsAtUs <= nowUs);
}

/** Moves the match on with the clock: a challenge is accepted, a full lobby starts. */
export function tick(match: Match, nowUs: number): void {
  if (match.status === "waiting" && seated(match, nowUs).length === 2) match.status = "lobby";
}

export function startMatch(match: Match, nowUs: number): boolean {
  if (match.status !== "lobby" || seated(match, nowUs).length < 2) return false;
  match.status = "playing";
  startRound(match, 1, nowUs);
  return true;
}

function startRound(match: Match, round: number, nowUs: number): void {
  match.currentRound = round;
  match.roundStartedAtUs = nowUs;
  const roundMs = match.settings.roundSeconds * 1000;
  const players = seated(match, nowUs).flatMap((s) => (s.player === null ? [] : [s.player]));
  match.opponents.set(
    round,
    players.map((p) => {
      const luck = seeded(`${match.id}:${round}:${p.name}`);
      return { name: p.name, solved: luck > 0.25, score: Math.round(luck * 40), finishMs: luck > 0.15 ? Math.round(roundMs * (0.3 + 0.6 * luck)) : Number.POSITIVE_INFINITY };
    }),
  );
}

/** The scratch store for your play in one round (same play flow as the daily games). */
export function roundStore(match: Match, round: number, today: string): DemoState {
  return match.roundPlays.get(round) ?? newDemoState(today);
}

/** Your progress and the sample players' progress during a round (display only). */
export function liveLane(match: Match, nowUs: number) {
  const elapsedMs = match.roundStartedAtUs === null ? 0 : (nowUs - match.roundStartedAtUs) / 1000;
  const roundMs = match.settings.roundSeconds * 1000;
  const opponents = match.opponents.get(match.currentRound) ?? [];
  const others = opponents.map((o) => ({ name: o.name, isMe: false, progress: Math.min(1, elapsedMs / Math.min(o.finishMs, roundMs)), finished: elapsedMs >= o.finishMs }));
  // Your own lane: done once your round play has ended. Until then the demo moves you along with
  // the clock (the real server would use your moves); the lane is display only, never your place.
  const myPlays = match.roundPlays.get(match.currentRound)?.plays ?? [];
  const iFinished = myPlays.some((p) => p.status === "ended");
  const mine = { name: ME, isMe: true, progress: iFinished ? 1 : myPlays.length === 0 ? 0 : Math.min(0.95, elapsedMs / roundMs), finished: iFinished };
  return [mine, ...others];
}

/** Ends the round: places everyone, then starts the next round or finishes the match. */
export function finishRound(match: Match, round: number, mine: { solved: boolean; score: number; durationMs: number } | null, nowUs: number): void {
  if (match.status !== "playing" || round !== match.currentRound || match.roundPlaces[round - 1] !== undefined) return;
  const opponents = match.opponents.get(round) ?? [];
  const entries = [
    { name: ME, isMe: true, moved: mine !== null, solved: mine?.solved ?? false, score: mine?.score ?? 0, durationMs: mine?.durationMs ?? null },
    ...opponents.map((o) => ({ name: o.name, isMe: false, moved: true, solved: o.solved && Number.isFinite(o.finishMs), score: o.score, durationMs: Number.isFinite(o.finishMs) ? o.finishMs : null })),
  ];
  const key = (e: (typeof entries)[number]) => [e.moved ? 0 : 1, e.solved ? 0 : 1, -e.score, Math.floor((e.durationMs ?? Number.MAX_SAFE_INTEGER) / TIME_STEP_MS)];
  const sorted = [...entries].sort((a, b) => compareKeys(key(a), key(b)));
  let place = 0;
  let previous: number[] | null = null;
  match.roundPlaces[round - 1] = sorted.map((e) => {
    if (previous === null || compareKeys(previous, key(e)) !== 0) place++;
    previous = key(e);
    return { name: e.name, isMe: e.isMe, place, solved: e.solved, durationMs: e.durationMs };
  });
  if (isDecided(match)) match.status = "finished";
  else startRound(match, round + 1, nowUs);
}

function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
  return 0;
}

/** Rooms play every round. A duel ends once someone has won more than half (best of N). */
function isDecided(match: Match): boolean {
  if (match.kind === "room") return match.roundPlaces.length >= match.settings.rounds;
  const needed = Math.floor(match.settings.rounds / 2) + 1;
  return standings(match).some((s) => s.roundWins >= needed) || match.roundPlaces.length >= match.settings.rounds;
}

/** The match places: lowest total of round positions, then more 1sts, then the last round. */
export function standings(match: Match) {
  const names = match.roundPlaces[0]?.map((p) => p.name) ?? [];
  const rows = names.map((name) => {
    const places = match.roundPlaces.map((round) => round.find((p) => p.name === name)?.place ?? round.length);
    return { name, total: places.reduce((a, b) => a + b, 0), roundWins: places.filter((p) => p === 1).length, last: places.at(-1) ?? 0 };
  });
  rows.sort((a, b) => a.total - b.total || b.roundWins - a.roundWins || a.last - b.last);
  return rows.map((row, i) => ({ ...row, place: i + 1 }));
}

/** How you look in lobbies and on podiums. */
export interface MyLook {
  /** The display name the player chose (matches are kept under ME inside; shown with this name). */
  readonly name: string;
  readonly avatarId: string;
  readonly poseId: string | null;
  readonly streakDays: number;
}

export function matchView(match: Match, nowUs: number, me: MyLook) {
  tick(match, nowUs);
  const people = seated(match, nowUs).map((s) => ({
    name: s.player?.name ?? me.name,
    avatarId: s.player?.avatarId ?? me.avatarId,
    poseId: s.player === null ? me.poseId : s.player.poseId,
    streakDays: s.player?.streakDays ?? me.streakDays,
    isMe: s.player === null,
    isHost: s.isHost,
    // Every opponent in the demo is a bot; the screens label them so.
    isBot: s.player !== null,
  }));
  const opponent = match.kind === "duel" ? (match.seats.find((s) => s.player !== null)?.player ?? undefined) : undefined;
  return {
    id: match.id,
    kind: match.kind,
    code: match.code,
    gameId: match.settings.gameId,
    roundCount: match.settings.rounds,
    roundSeconds: match.settings.roundSeconds,
    maxPlayers: match.settings.maxPlayers,
    visibility: match.settings.visibility,
    status: match.status,
    players: people,
    quickMatch: match.quickMatch,
    waitingFor: match.kind === "duel" && !match.quickMatch ? (opponent?.name ?? null) : null,
    record: opponent === undefined ? null : (SAMPLE_RECORDS[opponent.name] ?? [0, 0]),
    currentRound: match.currentRound,
    roundElapsedMs: match.roundStartedAtUs === null ? 0 : Math.round((nowUs - match.roundStartedAtUs) / 1000),
    rounds: match.roundPlaces.map((places, i) => ({ round: i + 1, places: places.map((p) => (p.isMe ? { ...p, name: me.name } : p)) })),
    standings: standings(match).map((row) => (row.name === ME ? { ...row, name: me.name } : row)),
  };
}
