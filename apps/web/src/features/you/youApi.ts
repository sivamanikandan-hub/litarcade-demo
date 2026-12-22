import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** The You tab's summary and Lit Coin history (Proposed endpoints). */
const youSchema = z.object({
  name: z.string(),
  kynHandle: z.string(),
  tagline: z.string().nullable(),
  playingSince: z.string(),
  look: z.object({ avatarId: z.string(), poseId: z.string().nullable(), backgroundId: z.string() }),
  coins: z.number(),
  streakDays: z.number(),
  badges: z.number(),
  friends: z.number(),
  milestones: z.object({ done: z.number(), total: z.number() }),
  emailAdded: z.boolean(),
});
export type YouData = z.infer<typeof youSchema>;

const historySchema = z.object({ balance: z.number(), rows: z.array(z.object({ id: z.string(), label: z.string(), amount: z.number(), date: z.string() })) });
export type CoinHistory = z.infer<typeof historySchema>;

export const youApi = {
  get: () => request("/api/you", youSchema),
  addEmail: () => request("/api/you/email", youSchema, jsonBody("POST", {})),
  coinHistory: () => request("/api/coins/history", historySchema),
};
