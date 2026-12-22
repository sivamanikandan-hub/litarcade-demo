/**
 * Ids of the daily games, in the order Home shows them. Shared by the server and the phone.
 * The rules registry (shared/games/registry.ts) must have exactly these; a test checks it.
 */
export const GAME_IDS = ["kyndicto", "stackd", "one_by_one", "dictokyn", "vowel_hunt", "tile_match", "sudoku", "across_down"] as const;

export type GameId = (typeof GAME_IDS)[number];

export function isGameId(value: string): value is GameId {
  return (GAME_IDS as readonly string[]).includes(value);
}
