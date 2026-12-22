/**
 * Every look a player can have: avatars, poses and avatar backgrounds. Shared by the server
 * (which decides prices and ownership) and the phone (which draws them). Art lives in
 * apps/web/public/looks/ (from the Figma AI avatars Jan chose, 14 Dec 2026).
 *
 * How a look is got (Jan, 14 Dec 2026: no levels; looks unlock by streak days or Lit Coins):
 * - free: everyone has it.
 * - streakDays: unlocks for free once the player's BEST streak reaches it (Proposed: best, so a
 *   broken streak doesn't take looks away), or can be bought earlier for `price` LC.
 * - price only: bought with Lit Coins. Purchases are final.
 * Prices and streak days are Proposed (14 Dec), awaiting Jan.
 */
export type LookKind = "avatar" | "pose" | "background";

export interface Look {
  readonly id: string;
  readonly kind: LookKind;
  readonly name: string;
  /** null = free for everyone. */
  readonly price: number | null;
  readonly streakDays: number | null;
  /** Poses only: the avatar they belong to. */
  readonly avatarId?: string;
}

const avatar = (id: string, name: string, price: number | null, streakDays: number | null): Look => ({ id, kind: "avatar", name, price, streakDays });
const pose = (id: string, avatarId: string, name: string, price: number | null): Look => ({ id, kind: "pose", name, price, streakDays: null, avatarId });
const background = (id: string, name: string, price: number | null): Look => ({ id, kind: "background", name, price, streakDays: null });

export const LOOKS: readonly Look[] = [
  // Two sets of 6; the first of each is free, later ones look more "gamer" (Jan, 14 Dec).
  avatar("f1", "Avatar F1", null, null),
  avatar("m1", "Avatar M1", null, null),
  avatar("f2", "Avatar F2", 1_000, 7),
  avatar("m2", "Avatar M2", 1_000, 7),
  avatar("f3", "Avatar F3", 1_000, 14),
  avatar("m3", "Avatar M3", 1_000, 14),
  avatar("f4", "Avatar F4", 2_000, 30),
  avatar("m4", "Avatar M4", 2_000, 30),
  avatar("f5", "Avatar F5", 3_000, 50),
  avatar("m5", "Avatar M5", 3_000, 50),
  avatar("f6", "Avatar F6", 3_000, 100),
  avatar("m6", "Avatar M6", 3_000, 100),
  // Full-body podium poses (Jan, 14 Dec: poses are rewards bought with Lit Coins). Only F2 has all four so far.
  pose("f2_stand", "f2", "Standing", null),
  pose("f2_thumbs", "f2", "Thumbs up", 2_000),
  pose("f2_cool", "f2", "Cool", 2_000),
  pose("f2_victory", "f2", "Victory", 5_000),
  pose("f3_stand", "f3", "Standing", null),
  pose("f5_stand", "f5", "Standing", null),
  pose("f6_stand", "f6", "Standing", null),
  pose("m4_stand", "m4", "Standing", null),
  pose("m5_stand", "m5", "Standing", null),
  pose("m6_stand", "m6", "Standing", null),
  // Avatar background scenes (Jan, 14 Dec). Meadow is free.
  background("meadow", "Meadow", null),
  background("ocean", "Ocean", 1_500),
  background("mountain_night", "Mountain night", 1_500),
  background("action_burst", "Action burst", 1_500),
  background("paint_splash", "Paint splash", 1_500),
  background("rocket_run", "Rocket run", 1_500),
];

export const DEFAULT_LOOK = { avatarId: "f1", poseId: null, backgroundId: "meadow" } as const;

export function findLook(id: string): Look | null {
  return LOOKS.find((look) => look.id === id) ?? null;
}
