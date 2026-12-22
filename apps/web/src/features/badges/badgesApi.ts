import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** Badges and the tagline under your name (Proposed endpoints). Badge names are PROPOSED. */
const badgeSchema = z.object({ id: z.string(), name: z.string(), group: z.string(), howToUnlock: z.string(), goal: z.number() });
const badgesSchema = z.object({
  total: z.number(),
  earned: z.array(badgeSchema.extend({ earnedOn: z.string().nullable() })),
  locked: z.array(badgeSchema.extend({ progress: z.number() })),
  tagline: z.string().nullable(),
  taglineBadgeId: z.string().nullable(),
});
export type Badges = z.infer<typeof badgesSchema>;

export const badgesApi = {
  get: () => request("/api/badges", badgesSchema),
  setTagline: (badgeId: string | null) => request("/api/badges/tagline", badgesSchema, jsonBody("PUT", { badgeId })),
};

export const BADGES_PATH = "/you/badges";
export const TAGLINE_PATH = "/you/badges/tagline";
