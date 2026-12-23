import { z } from "zod";
import { request } from "../../api/litArcadeApi";

/**
 * GET /api/rank?period&scope (Proposed). Boards rank by points from the 8 daily games.
 * Open with Jan (22 Dec): what the weekly board ranks by. Only the server's number changes;
 * this screen shows whatever `points` it sends.
 */
const rowSchema = z.object({
  place: z.number(),
  name: z.string(),
  avatarId: z.string(),
  poseId: z.string().nullable(),
  streakDays: z.number(),
  points: z.number(),
  isMe: z.boolean(),
  /** Places moved since the start of today's games: up is positive. */
  change: z.number(),
});
const rankSchema = z.object({
  period: z.enum(["today", "week"]),
  scope: z.string(),
  scopes: z.array(z.object({ id: z.string(), label: z.string() })),
  lastWeeksChamp: z.object({ name: z.string(), points: z.number() }).nullable(),
  weeklyRewards: z.array(z.string()),
  rows: z.array(rowSchema),
  nudge: z.object({ gap: z.number(), name: z.string(), place: z.number() }).nullable(),
});
export type RankData = z.infer<typeof rankSchema>;
export type RankRow = z.infer<typeof rowSchema>;
export type RankPeriod = RankData["period"];

export const getRank = (period: RankPeriod, scope: string) =>
  request(`/api/rank?period=${period}&scope=${encodeURIComponent(scope)}`, rankSchema);
