import { z } from "zod";
import { jsonBody, request } from "../api/litArcadeApi";

/** Face-Off rooms and duels (Proposed endpoints, docs/api-contract.md). Places only, never coins. */
const gameIdSchema = z.string();

const roundPlaceSchema = z.object({ name: z.string(), isMe: z.boolean(), place: z.number(), solved: z.boolean(), durationMs: z.number().nullable() });

const matchSchema = z.object({
  id: z.string(),
  kind: z.enum(["room", "duel"]),
  code: z.string(),
  gameId: gameIdSchema,
  roundCount: z.number(),
  roundSeconds: z.number(),
  maxPlayers: z.number(),
  visibility: z.enum(["private", "public"]),
  status: z.enum(["waiting", "lobby", "playing", "finished", "declined"]),
  players: z.array(z.object({ name: z.string(), avatarId: z.string(), poseId: z.string().nullable(), streakDays: z.number(), isMe: z.boolean(), isHost: z.boolean(), isBot: z.boolean() })),
  quickMatch: z.boolean(),
  waitingFor: z.string().nullable(),
  record: z.tuple([z.number(), z.number()]).nullable(),
  currentRound: z.number(),
  roundElapsedMs: z.number(),
  rounds: z.array(z.object({ round: z.number(), places: z.array(roundPlaceSchema) })),
  standings: z.array(z.object({ name: z.string(), place: z.number(), total: z.number(), roundWins: z.number() })),
});
export type Match = z.infer<typeof matchSchema>;
export type MatchPlayer = Match["players"][number];

const roomsSchema = z.object({
  rooms: z.array(z.object({ code: z.string(), host: z.string(), name: z.string(), gameId: gameIdSchema, seated: z.number(), maxPlayers: z.number() })),
});
export type PublicRoom = z.infer<typeof roomsSchema>["rooms"][number];

const opponentsSchema = z.object({
  friends: z.array(z.object({ name: z.string(), avatarId: z.string(), streakDays: z.number(), online: z.boolean(), isBot: z.boolean(), record: z.tuple([z.number(), z.number()]).nullable() })),
});
export type DuelFriend = z.infer<typeof opponentsSchema>["friends"][number];

const laneSchema = z.object({ round: z.number(), lane: z.array(z.object({ name: z.string(), isMe: z.boolean(), progress: z.number(), finished: z.boolean() })) });
export type LiveLane = z.infer<typeof laneSchema>["lane"];

export type RoundSeconds = 60 | 180 | 300;

const matchPath = (id: string) => `/api/face-off/matches/${encodeURIComponent(id)}`;

export const faceOffApi = {
  publicRooms: () => request("/api/face-off/rooms", roomsSchema),
  host: (settings: { gameId: string; rounds: number; roundSeconds: RoundSeconds; maxPlayers: number; visibility: "private" | "public" }) =>
    request("/api/face-off/rooms", matchSchema, jsonBody("POST", settings)),
  join: (code: string) => request("/api/face-off/rooms/join", matchSchema, jsonBody("POST", { code })),
  duelFriends: () => request("/api/face-off/duels/opponents", opponentsSchema),
  challenge: (settings: { gameId: string; bestOf: 1 | 3 | 5; roundSeconds: RoundSeconds; opponent: string | null }) =>
    request("/api/face-off/duels", matchSchema, jsonBody("POST", settings)),
  match: (id: string) => request(matchPath(id), matchSchema),
  start: (id: string) => request(`${matchPath(id)}/start`, matchSchema, jsonBody("POST", {})),
  leave: (id: string) => request(`${matchPath(id)}/leave`, z.object({ left: z.boolean() }), jsonBody("POST", {})),
  live: (id: string, round: number) => request(`${matchPath(id)}/rounds/${round}/live`, laneSchema),
  finishRound: (id: string, round: number) => request(`${matchPath(id)}/rounds/${round}/finish`, matchSchema, jsonBody("POST", {})),
  /** Where the game screen's own open / move / give-up calls go during a round. */
  roundBase: (id: string, round: number) => `${matchPath(id)}/rounds/${round}`,
};

export const matchPathFor = (id: string) => `/face-off/match/${encodeURIComponent(id)}`;
