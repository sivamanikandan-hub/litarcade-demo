import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** Seasons and contests as players see them (Proposed endpoints). Admins create them (not in this build). */
const seasonSchema = z.object({
  id: z.string(),
  name: z.string(),
  startsOn: z.string(),
  endsOn: z.string(),
  games: z.array(z.object({ id: z.string(), name: z.string(), ruleGameId: z.string(), line: z.string() })),
  playedToday: z.array(z.string()),
  contests: z.array(z.object({ id: z.string(), title: z.string(), closesOn: z.string(), winnersCount: z.number() })),
});
export type Season = z.infer<typeof seasonSchema>;

const contestSchema = z.object({
  id: z.string(),
  title: z.string(),
  seasonName: z.string(),
  prizeLc: z.number(),
  winnersCount: z.number(),
  closesOn: z.string(),
  announceOn: z.string(),
  riddles: z.array(z.object({ n: z.number(), text: z.string() })),
  answers: z.array(z.string()),
  submittedOn: z.string().nullable(),
});
export type Contest = z.infer<typeof contestSchema>;

const resultsSchema = z.union([
  z.object({ announced: z.literal(false), announceOn: z.string() }),
  z.object({ announced: z.literal(true), title: z.string(), prizeLc: z.number(), won: z.boolean(), winners: z.array(z.object({ name: z.string(), isMe: z.boolean() })) }),
]);
export type ContestResults = z.infer<typeof resultsSchema>;

/** Most characters in one contest answer (the server checks it too). */
export const ANSWER_MAX = 200;

export const seasonsApi = {
  current: () => request("/api/seasons/current", z.object({ season: seasonSchema.nullable() })),
  gameBase: (seasonId: string, seasonGameId: string) => `/api/seasons/${encodeURIComponent(seasonId)}/games/${encodeURIComponent(seasonGameId)}`,
  contest: (id: string) => request(`/api/contests/${encodeURIComponent(id)}`, contestSchema),
  saveAnswers: (id: string, answers: string[]) => request(`/api/contests/${encodeURIComponent(id)}/answers`, contestSchema, jsonBody("PUT", { answers })),
  submit: (id: string) => request(`/api/contests/${encodeURIComponent(id)}/submit`, contestSchema, jsonBody("POST", {})),
  results: (id: string, preview: string | null) => request(`/api/contests/${encodeURIComponent(id)}/results${preview === null ? "" : `?preview=${encodeURIComponent(preview)}`}`, resultsSchema),
};

export const SEASON_PATH = "/season";
export const contestPath = (id: string) => `/contest/${encodeURIComponent(id)}`;
