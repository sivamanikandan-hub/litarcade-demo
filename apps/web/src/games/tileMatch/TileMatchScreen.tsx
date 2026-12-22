import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame } from "../shared/useDailyGame";

/** Tile Match's part of the play view (server/games/tileMatch/tileMatchGame.ts `view`). */
const boardSchema = z.object({
  tileCount: z.number(),
  tiles: z.array(z.string().nullable()),
  matched: z.array(z.number()),
  faceUp: z.number().nullable(),
  lastMiss: z.tuple([z.number(), z.number()]).nullable(),
  moves: z.number(),
});
const api = gamesApi("tile_match", boardSchema);

/** Tile Match: find all 12 pairs in as few moves as you can. Each flip is checked by the server. */
export function TileMatchScreen() {
  return (
    <GameFrame gameId="tile_match">
      <TileMatchGame />
    </GameFrame>
  );
}

function TileMatchGame() {
  const { play, sending, loadFailed, reload, sendMove, giveUp } = useDailyGame(api);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";

  return (
    <>
      <p className="m-0 text-center font-semibold" aria-live="polite">
        {board.matched.length / 2} of {board.tileCount / 2} pairs · {board.moves} moves
      </p>
      <div role="grid" aria-label="Tiles" className="grid grid-cols-4 gap-2">
        {board.tiles.map((face, index) => {
          const matched = board.matched.includes(index);
          // A just-missed pair stays visible until the next flip, and can be flipped again.
          const open = face !== null && !(board.lastMiss?.includes(index) ?? false);
          return (
            <button
              type="button"
              key={index}
              role="gridcell"
              aria-label={face === null ? `Tile ${index + 1}, face down` : `Tile ${index + 1}, ${face}${matched ? ", matched" : ""}`}
              disabled={!playing || sending || matched || open}
              onClick={() => void sendMove({ type: "flip", tile: index })}
              className={`grid aspect-square place-items-center rounded-tab text-2xl font-extrabold shadow-card ${
                face === null ? "bg-game-tile-match text-ink" : matched ? "bg-mint text-ink" : "bg-card text-ink ring-2 ring-ink"
              }`}
            >
              {face ?? ""}
            </button>
          );
        })}
      </div>
      {playing ? (
        <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
      ) : (
        <GameResult play={play} details={<p className="m-0 text-center text-sm">{board.moves} moves</p>} />
      )}
    </>
  );
}
