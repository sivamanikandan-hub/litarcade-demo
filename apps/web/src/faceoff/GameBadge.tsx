import { gameInfo } from "../games/gameInfo";

/** A game's coloured square with its first letter (Face-Off lists, settings, lobby). */
export function GameBadge({ gameId, size = "medium" }: { gameId: string; size?: "small" | "medium" }) {
  const game = gameInfo(gameId);
  const box = size === "small" ? "size-6 text-xs rounded-tag" : "size-10 text-base rounded-tab";
  return (
    <span aria-hidden="true" className={`grid flex-none place-items-center font-extrabold ring-2 ring-ink ${box} ${game?.colourClass ?? "bg-card"}`}>
      {game?.name.charAt(0) ?? "?"}
    </span>
  );
}
