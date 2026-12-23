/**
 * DEMO BUILD ONLY. The made-up people, events and rooms around the sample player, so every
 * screen has something to show. Names are the design canvas's sample names; none is real.
 */
export interface SamplePlayer {
  readonly name: string;
  readonly avatarId: string;
  readonly poseId: string | null;
  readonly streakDays: number;
  /** Points today and this week, before the demo player's own games. */
  readonly today: number;
  readonly week: number;
  readonly friend: boolean;
}

export const SAMPLE_PLAYERS: readonly SamplePlayer[] = [
  { name: "NishaK", avatarId: "f6", poseId: "f6_stand", streakDays: 31, today: 420, week: 2_610, friend: false },
  { name: "ArunK", avatarId: "m5", poseId: "m5_stand", streakDays: 21, today: 385, week: 2_480, friend: true },
  { name: "MeeraJ", avatarId: "f3", poseId: "f3_stand", streakDays: 9, today: 350, week: 2_260, friend: true },
  { name: "TanviN", avatarId: "f4", poseId: null, streakDays: 14, today: 310, week: 1_940, friend: false },
  { name: "RohanD", avatarId: "m2", poseId: null, streakDays: 6, today: 290, week: 1_820, friend: false },
  { name: "KabirM", avatarId: "m3", poseId: null, streakDays: 3, today: 160, week: 1_610, friend: false },
  { name: "KiranR", avatarId: "m4", poseId: "m4_stand", streakDays: 12, today: 140, week: 1_480, friend: false },
  { name: "PoojaD", avatarId: "f5", poseId: "f5_stand", streakDays: 30, today: 120, week: 1_350, friend: false },
  { name: "Sid", avatarId: "m1", poseId: null, streakDays: 2, today: 90, week: 760, friend: true },
  { name: "VikramS", avatarId: "m6", poseId: "m6_stand", streakDays: 5, today: 60, week: 540, friend: false },
];

/** KYN events Jan's admin panel would pick (sample dates around the demo's today). */
export const SAMPLE_EVENTS = [
  { id: "ev_quiz", title: "Saturday Quiz Night", place: "Indiranagar", daysFromToday: 4, time: "7 PM", note: "Few seats left", tone: "blue" },
  { id: "ev_brunch", title: "Board Game Brunch", place: "Church Street", daysFromToday: 5, time: "11 AM", note: "120 going", tone: "brown" },
  { id: "ev_scrabble", title: "Scrabble Night", place: "HSR Layout", daysFromToday: 8, time: "8 PM", note: "New", tone: "violet" },
] as const;

/** Chat rooms (Jan, 11 Dec 2026: own chat with preset messages, emojis and stickers). */
export const SAMPLE_ROOMS = [
  {
    id: "lounge",
    name: "Lit Arcade Lounge",
    kind: "lounge",
    unlockGameId: null,
    messages: [
      { from: "MeeraJ", text: "anyone up for StackD at 9?", minutesAgo: 14 },
      { from: "ArunK", text: "I'm in. Room code BLZQ", minutesAgo: 12 },
      { from: "PoojaD", text: "GG everyone", minutesAgo: 3 },
    ],
  },
  {
    id: "spoilers_kyndicto",
    name: "Today's KYNdicto",
    kind: "spoilers",
    unlockGameId: "kyndicto",
    messages: [
      { from: "NishaK", text: "Got it in 3 🔥", minutesAgo: 40 },
      { from: "KiranR", text: "Nice word", minutesAgo: 22 },
    ],
  },
  {
    id: "spoilers_across_down",
    name: "Today's AcrossDown",
    kind: "spoilers",
    unlockGameId: "across_down",
    messages: [{ from: "TanviN", text: "That theme 😂", minutesAgo: 30 }],
  },
] as const;

/** Preset lines and emojis players can send (Jan, 11 Dec 2026: no free typing). */
export const CHAT_PRESETS = ["I'm in", "Room code?", "Good luck", "GG", "Rematch?", "Nice word", "Yes", "No"] as const;
export const CHAT_EMOJIS = ["😂", "🔥", "👏", "😎"] as const;
export const CHAT_STICKERS = ["🏆", "🎉", "🧠", "⚡", "🍀", "👑"] as const;
