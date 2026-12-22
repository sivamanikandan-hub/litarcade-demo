import type { ComponentType } from "react";
import { AcrossDownScreen } from "./acrossDown/AcrossDownScreen";
import { DictokynScreen } from "./dictokyn/DictokynScreen";
import { KyndictoScreen } from "./kyndicto/KyndictoScreen";
import { OneByOneScreen } from "./oneByOne/OneByOneScreen";
import { StackdScreen } from "./stackd/StackdScreen";
import { SudokuScreen } from "./sudoku/SudokuScreen";
import { TileMatchScreen } from "./tileMatch/TileMatchScreen";
import { VowelHuntScreen } from "./vowelHunt/VowelHuntScreen";

import { GAMES_INFO, type GameInfo } from "./gameInfo";

export { gameInfo, playPath } from "./gameInfo";

export interface GameCard extends GameInfo {
  readonly Screen: ComponentType;
}

const SCREENS: Record<string, ComponentType> = {
  kyndicto: KyndictoScreen,
  stackd: StackdScreen,
  one_by_one: OneByOneScreen,
  dictokyn: DictokynScreen,
  vowel_hunt: VowelHuntScreen,
  tile_match: TileMatchScreen,
  sudoku: SudokuScreen,
  across_down: AcrossDownScreen,
};

/** Every daily game with its screen, in Home order. Each opens at /play/{id}. */
export const GAME_CATALOG: readonly GameCard[] = GAMES_INFO.map((game) => {
  const Screen = SCREENS[game.id];
  if (Screen === undefined) throw new Error(`No screen for ${game.id}`);
  return { ...game, Screen };
});
