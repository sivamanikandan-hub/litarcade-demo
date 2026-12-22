import { DEFAULT_LOOK } from "../../../../shared/looks/lookCatalog";
import { dayBefore } from "../../../../shared/lib/istDate";

/**
 * DEMO BUILD ONLY (hosted demo, Jan 22 Dec 2026).
 * Everything the real server keeps in its database is kept here, in the browser's
 * localStorage, for one sample player. Nothing leaves the browser.
 */
export interface DemoPuzzle {
  readonly id: string;
  readonly gameId: string;
  readonly date: string;
  readonly answer: unknown;
}

export interface DemoPlay {
  readonly puzzleId: string;
  readonly startedAtUs: number;
  readonly status: "in_progress" | "ended";
  readonly endReason: "completed" | "gave_up" | null;
  readonly state: unknown;
  readonly score: number | null;
  readonly solved: boolean | null;
  readonly durationUs: number | null;
}

export interface DemoStreakReward {
  readonly date: string;
  readonly streakDay: number;
  readonly kind: "daily" | "chest";
  readonly amount: number;
  readonly claimed: boolean;
}

export interface DemoState {
  readonly version: 1;
  readonly puzzles: readonly DemoPuzzle[];
  readonly plays: readonly DemoPlay[];
  /** Games opened per IST day: 3 different games make a streak day (Jan, 15 Dec 2026). */
  readonly openedByDate: Readonly<Record<string, readonly string[]>>;
  readonly streak: { readonly currentDays: number; readonly bestDays: number; readonly lastCountedDate: string | null };
  /** Add-only, like the real coin ledger: the balance is the sum. */
  readonly coinLedger: readonly { readonly amount: number; readonly reason: string; readonly requestId: string }[];
  readonly streakRewards: readonly DemoStreakReward[];
  readonly ownedLooks: readonly string[];
  readonly currentLook: { readonly avatarId: string; readonly poseId: string | null; readonly backgroundId: string };
  /** Added with the full-design screens (22 Dec); older saved demos simply don't have them yet. */
  readonly chatSent?: readonly { readonly roomId: string; readonly text: string; readonly atUs: number }[];
  readonly emailAdded?: boolean;
  /** You tab extras (22 Dec): the chosen badge tagline, settings, and friends removed or blocked. */
  readonly taglineBadgeId?: string | null;
  readonly settings?: DemoSettings;
  readonly removedFriends?: readonly string[];
  /** Chosen on first visit (prototype A3); the KYN name is used until then. */
  readonly displayName?: string;
}

export interface DemoSettings {
  readonly streakReminder: boolean;
  readonly whatsappReminders: boolean;
  readonly sound: boolean;
}

/** Sample player, so every screen has something to show. Obviously fake values only. */
export const DEMO_PLAYER = {
  name: "Asha",
} as const;

/**
 * A new demo starts mid-streak (6 days, last counted yesterday) with some Lit Coins,
 * so a reviewer sees the streak road chest on day 7 and can try the store.
 */
export function newDemoState(today: string): DemoState {
  return {
    version: 1,
    puzzles: [],
    plays: [],
    openedByDate: {},
    streak: { currentDays: 6, bestDays: 12, lastCountedDate: dayBefore(today) },
    coinLedger: [
      { amount: 50, reason: "welcome", requestId: "welcome" },
      { amount: 3_000, reason: "demo_sample", requestId: "demo_sample" },
    ],
    streakRewards: [],
    ownedLooks: [],
    currentLook: DEFAULT_LOOK,
  };
}

export interface DemoStorage {
  load(): DemoState | null;
  save(state: DemoState): void;
}

const STORAGE_KEY = "lit-arcade-demo-v1";

/** The browser's localStorage. A damaged or old entry starts a fresh demo. */
export const browserStorage: DemoStorage = {
  load() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const state = saved === null ? null : (JSON.parse(saved) as DemoState);
      return state?.version === 1 ? state : null;
    } catch {
      return null;
    }
  },
  save(state) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
};
