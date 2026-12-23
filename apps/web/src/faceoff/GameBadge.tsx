import { GameIcon } from "../design-system";
import { gameInfo } from "../games/gameInfo";

const SIZES = {
  small: { box: "h-6 w-6 rounded-md", icon: 12 },
  medium: { box: "h-8.5 w-8.5 rounded-r10", icon: 17 },
  large: { box: "h-11 w-11 rounded-r13", icon: 22 },
} as const;

/** A game's icon on its colour (design: Face-Off lists, room settings, lobby). */
export function GameBadge({ gameId, size = "medium", onWhite = false }: { gameId: string; size?: keyof typeof SIZES; onWhite?: boolean }) {
  const game = gameInfo(gameId);
  const { box, icon } = SIZES[size];
  return (
    <span aria-hidden="true" className={`grid flex-none place-items-center text-ink ${box} ${onWhite ? "bg-card" : (game?.colourClass ?? "bg-card")}`}>
      <GameIcon gameId={gameId} size={icon} />
    </span>
  );
}
