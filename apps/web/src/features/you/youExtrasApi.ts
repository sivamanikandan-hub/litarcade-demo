import { z } from "zod";
import { request } from "../../api/litArcadeApi";

/** Milestones (Y5), game stats and Face-Off history on the You tab (Proposed endpoints). */
const milestonesSchema = z.object({
  rows: z.array(z.object({ id: z.string(), label: z.string(), value: z.number(), goal: z.number(), reward: z.string() })),
  done: z.array(z.object({ id: z.string(), label: z.string() })),
});
const statsSchema = z.object({ games: z.array(z.object({ gameId: z.string(), played: z.number(), solved: z.number(), bestTimeMs: z.number() })) });
const historySchema = z.object({
  duels: z.object({ wins: z.number(), losses: z.number() }),
  matches: z.array(z.object({ id: z.string(), kind: z.enum(["room", "duel"]), gameId: z.string(), date: z.string(), against: z.string().nullable(), place: z.number(), players: z.number() })),
});

export const youExtrasApi = {
  milestones: () => request("/api/milestones", milestonesSchema),
  stats: () => request("/api/you/stats", statsSchema),
  faceOffHistory: () => request("/api/you/face-off-history", historySchema),
};
