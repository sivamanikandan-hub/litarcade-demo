import { z } from "zod";
import { jsonBody, request } from "../../api/litArcadeApi";

/** Friends and profiles (Proposed endpoints). Friends come only from a shared link (Jan, 14 Dec 2026). */
const friendsSchema = z.object({
  inviteLink: z.string(),
  invited: z.number(),
  inviteCap: z.number(),
  friends: z.array(z.object({ name: z.string(), avatarId: z.string().nullable(), streakDays: z.number(), tagline: z.string().nullable(), noGamesYet: z.boolean() })),
});
export type Friends = z.infer<typeof friendsSchema>;

const profileSchema = z.object({
  name: z.string(),
  avatarId: z.string(),
  poseId: z.string().nullable(),
  tagline: z.string().nullable(),
  playingSince: z.string(),
  streakDays: z.number(),
  placeToday: z.number(),
  duelRecord: z.tuple([z.number(), z.number()]).nullable(),
  isFriend: z.boolean(),
  badges: z.object({ earned: z.array(z.string()), total: z.number() }),
});
export type PlayerProfile = z.infer<typeof profileSchema>;


export type FriendAction = "remove" | "block" | "report";

export const friendsApi = {
  list: () => request("/api/friends", friendsSchema),
  act: (name: string, action: FriendAction) => request(`/api/friends/${encodeURIComponent(name)}/${action}`, friendsSchema, jsonBody("POST", {})),
  profile: (name: string) => request(`/api/players/${encodeURIComponent(name)}`, profileSchema),
};

export const playerPath = (name: string) => `/players/${encodeURIComponent(name)}`;
