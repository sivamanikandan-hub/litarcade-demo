import { type GameId } from "./gameIds.js";
import type { AnyGameEngine } from "./engine.js";
import { acrossDown } from "./acrossDown/acrossDownGame.js";
import { dictokyn } from "./dictokyn/dictokynGame.js";
import { kyndicto } from "./kyndicto/kyndictoGame.js";
import { oneByOne } from "./oneByOne/oneByOneGame.js";
import { stackd } from "./stackd/stackdGame.js";
import { sudoku } from "./sudoku/sudokuGame.js";
import { tileMatch } from "./tileMatch/tileMatchGame.js";
import { vowelHunt } from "./vowelHunt/vowelHuntGame.js";

export { GAME_IDS, isGameId, type GameId } from "./gameIds.js";

/**
 * Every daily game's rules, by id (standards 3.3). A game's rules live in its own folder
 * under shared/games/. Adding a game = a new folder, its id in shared/games/gameIds.ts,
 * and one line here; no other game's code changes.
 */
export const GAMES: Readonly<Record<GameId, AnyGameEngine>> = {
  kyndicto,
  stackd,
  one_by_one: oneByOne,
  dictokyn,
  vowel_hunt: vowelHunt,
  tile_match: tileMatch,
  sudoku,
  across_down: acrossDown,
};
