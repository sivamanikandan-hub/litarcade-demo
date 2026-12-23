import { z } from "zod";
import { request } from "../../api/litArcadeApi";

/** GET /api/home: the social and KYN parts of Home (Proposed endpoint, see docs/api-contract.md). */
const homeSchema = z.object({
  date: z.string(),
  playingNow: z.array(z.object({ name: z.string(), avatarId: z.string() })),
  activity: z.array(z.string()),
  playedGameIds: z.array(z.string()),
  rankToday: z.object({ place: z.number(), scope: z.string(), change: z.number() }),
  events: z.array(z.object({ id: z.string(), title: z.string(), place: z.string(), date: z.string(), time: z.string(), note: z.string(), tone: z.enum(["blue", "brown", "violet"]) })),
});
export type HomeData = z.infer<typeof homeSchema>;
export type KynEvent = HomeData["events"][number];

export const getHome = () => request("/api/home", homeSchema);
