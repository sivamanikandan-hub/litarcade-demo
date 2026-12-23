import { z } from "zod";
import { request } from "../../api/litArcadeApi";

/** GET /api/games/{gameId}/podium?scope (Proposed): today's top 3 for the result screen. */
const podiumSchema = z.object({
  scope: z.enum(["friends", "lit_arcade", "global"]),
  top: z.array(z.object({ place: z.number(), name: z.string(), avatarId: z.string(), poseId: z.string().nullable(), streakDays: z.number(), score: z.number(), durationMs: z.number(), isMe: z.boolean() })),
  board: z.array(z.object({ place: z.number(), name: z.string(), avatarId: z.string(), isMe: z.boolean() })),
  myPlace: z.number().nullable(),
  total: z.number(),
  today: z.object({ playedGameIds: z.array(z.string()), played: z.number(), streakDays: z.number(), streakCountedToday: z.boolean() }),
});
export type Podium = z.infer<typeof podiumSchema>;
export type PodiumScope = Podium["scope"];

export const getPodium = (gameId: string, scope: PodiumScope) => request(`/api/games/${gameId}/podium?scope=${scope}`, podiumSchema);
