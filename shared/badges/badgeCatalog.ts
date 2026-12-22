/**
 * The launch badges. PROPOSED (rules spec, "Badge list at launch", 14 Dec 2026): Jan has not
 * approved names or goals yet (spec decision #19). Badges give no Lit Coins; streak rewards
 * are separate (shared/coins/). Every badge has a goal the app can count, for a progress bar.
 */
export type BadgeGroup = "streak" | "games" | "all_rounder" | "face_off" | "duels" | "friends" | "rank" | "special";

export interface Badge {
  readonly id: string;
  readonly name: string;
  readonly group: BadgeGroup;
  readonly howToUnlock: string;
  /** The number the progress bar counts to (1 for one-off badges). */
  readonly goal: number;
}

export const BADGES: readonly Badge[] = [
  { id: "spark", name: "Spark", group: "streak", howToUnlock: "Reach a 3-day streak", goal: 3 },
  { id: "kindle", name: "Kindle", group: "streak", howToUnlock: "Reach a 7-day streak", goal: 7 },
  { id: "wordsmith", name: "Wordsmith", group: "streak", howToUnlock: "Reach a 14-day streak", goal: 14 },
  { id: "blaze", name: "Blaze", group: "streak", howToUnlock: "Reach a 30-day streak", goal: 30 },
  { id: "inferno", name: "Inferno", group: "streak", howToUnlock: "Reach a 50-day streak", goal: 50 },
  { id: "eternal_flame", name: "Eternal Flame", group: "streak", howToUnlock: "Reach a 100-day streak", goal: 100 },
  { id: "two_shot", name: "Two-Shot", group: "games", howToUnlock: "Solve KYNdicto in 2 guesses or fewer, 5 times", goal: 5 },
  { id: "tower_boss", name: "Tower Boss", group: "games", howToUnlock: "Score 500 in one StackD game", goal: 500 },
  { id: "clean_sheet", name: "Clean Sheet", group: "games", howToUnlock: "Finish One by One with no wrong letters, 5 times", goal: 5 },
  { id: "reverse_genius", name: "Reverse Genius", group: "games", howToUnlock: "Solve every dictoKYN row, 10 times", goal: 10 },
  { id: "sharp_eye", name: "Sharp Eye", group: "games", howToUnlock: "Clear 10 words in one Vowel Hunt game", goal: 10 },
  { id: "photo_memory", name: "Photo Memory", group: "games", howToUnlock: "Finish Tile Match with no misses, 3 times", goal: 3 },
  { id: "grid_master", name: "Grid Master", group: "games", howToUnlock: "Finish Sudoku with no mistakes, 5 times", goal: 5 },
  { id: "crossword_ace", name: "Crossword Ace", group: "games", howToUnlock: "Finish AcrossDown without Reveal, 10 times", goal: 10 },
  { id: "full_house", name: "Full House", group: "all_rounder", howToUnlock: "Finish all 8 daily games in one day", goal: 8 },
  { id: "regular", name: "Regular", group: "all_rounder", howToUnlock: "Play 100 games", goal: 100 },
  { id: "room_rookie", name: "Room Rookie", group: "face_off", howToUnlock: "Win your first Face-Off match", goal: 1 },
  { id: "podium_regular", name: "Podium Regular", group: "face_off", howToUnlock: "Finish top 3 in 10 Face-Off matches", goal: 10 },
  { id: "party_host", name: "Party Host", group: "face_off", howToUnlock: "Host 10 rooms that start with 3 or more players", goal: 10 },
  { id: "duelist", name: "Duelist", group: "duels", howToUnlock: "Win your first duel", goal: 1 },
  { id: "unbeaten", name: "Unbeaten", group: "duels", howToUnlock: "Win 5 duels in a row", goal: 5 },
  { id: "connector", name: "Connector", group: "friends", howToUnlock: "Invite 1 friend who finishes a game", goal: 1 },
  { id: "squad_builder", name: "Squad Builder", group: "friends", howToUnlock: "Invite 5 friends who finish a game", goal: 5 },
  { id: "top_10", name: "Top 10", group: "rank", howToUnlock: "Finish in the top 10 of a weekly board", goal: 1 },
  { id: "weekly_champ", name: "Weekly Champ", group: "rank", howToUnlock: "Finish 1st on a weekly board", goal: 1 },
  { id: "og_player", name: "OG Player", group: "special", howToUnlock: "Played on the old Lit Arcade before the move", goal: 1 },
  { id: "season_star", name: "Season Star", group: "special", howToUnlock: "Play 5 games in a live season", goal: 5 },
  { id: "comeback", name: "Comeback", group: "special", howToUnlock: "Restore a streak, then reach 7 more days", goal: 7 },
];

export function findBadge(id: string): Badge | undefined {
  return BADGES.find((b) => b.id === id);
}
