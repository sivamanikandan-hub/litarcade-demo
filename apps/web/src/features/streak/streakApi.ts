import { z } from "zod";
import { request } from "../../api/litArcadeApi";

/** GET /api/streak/road (Proposed): the streak road page (prototype T1) and rewards list (T6). */
const roadSchema = z.object({
  currentDays: z.number(),
  bestDays: z.number(),
  todayDay: z.number(),
  countedToday: z.boolean(),
  gamesToday: z.number(),
  gamesNeeded: z.number(),
  startedOn: z.string().nullable(),
  nextChest: z.object({ day: z.number(), amount: z.number(), daysToGo: z.number(), badge: z.string().nullable() }).nullable(),
  road: z.array(z.object({ day: z.number(), amount: z.number(), chest: z.boolean(), status: z.enum(["collected", "waiting", "today", "ahead"]) })),
  earnedThisStreak: z.number(),
  bigDays: z.array(z.number()),
  freeRestoresLeft: z.number(),
  rewards: z.array(z.object({ day: z.number(), amount: z.number(), badge: z.string().nullable() })),
});
export type StreakRoad = z.infer<typeof roadSchema>;

export const getStreakRoad = () => request("/api/streak/road", roadSchema);
