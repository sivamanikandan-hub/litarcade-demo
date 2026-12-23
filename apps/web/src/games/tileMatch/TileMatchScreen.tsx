import { z } from "zod";
import { gamesApi } from "../../api/gamesApi";
import { LineIcon } from "../../design-system";
import { GameFrame } from "../shared/GameFrame";
import { GameLoadState } from "../shared/GameLoadState";
import { GameResult } from "../shared/GameResult";
import { GiveUpButton } from "../shared/GiveUpButton";
import { useDailyGame } from "../shared/useDailyGame";
import { useFrameClock } from "../shared/useFrameClock";

/** Tile Match's part of the play view (server/games/tileMatch/tileMatchGame.ts `view`). */
const boardSchema = z.object({
  tileCount: z.number(),
  tiles: z.array(z.string().nullable()),
  matched: z.array(z.number()),
  faceUp: z.number().nullable(),
  lastMiss: z.tuple([z.number(), z.number()]).nullable(),
  moves: z.number(),
  streak: z.number(),
  misses: z.number(),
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
  useFrameClock(play);
  if (play === null) return <GameLoadState failed={loadFailed} onRetry={reload} />;
  const board = play.board;
  const playing = play.status === "in_progress";
  const pairsFound = board.matched.length / 2;
  const pairCount = board.tileCount / 2;
  // One face per found pair, in the order they were found, for the tray at the bottom.
  const foundFaces = board.matched.filter((_, index) => index % 2 === 0).map((tile) => board.tiles[tile] ?? "");

  return (
    <>
      <div className="flex flex-none items-center justify-between text-chip font-bold" aria-live="polite">
        <span>Tap two cards to find a pair</span>
        <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs">
          {board.streak} in a row · {board.misses} {board.misses === 1 ? "miss" : "misses"}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {/* The live game has 12 pairs, so the design's 4 x 4 board becomes 6 x 4 with smaller cards. */}
        <div role="grid" aria-label="Tiles" className="grid grid-cols-6 gap-1.5 rounded-tab-bar bg-card p-2.5 shadow-card">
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
                className={`relative grid size-11.5 place-items-center overflow-hidden rounded-r14 text-size-23 font-extrabold ${
                  face === null
                    ? "bg-linear-150 from-lilac-soft to-game-tile-match shadow-drop-lilac"
                    : matched
                      ? "bg-lilac-pale text-violet inset-ring-2 inset-ring-violet"
                      : "animate-rise bg-card text-ink inset-ring-2 inset-ring-ink"
                }`}
              >
                {face === null ? <CardBack /> : face}
                {matched && (
                  <span className="absolute top-0.5 right-0.5 grid size-3.5 place-items-center rounded-full bg-violet text-card">
                    <LineIcon size={9}>
                      <path d="M5 12l5 5 9-10" />
                    </LineIcon>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex-none rounded-r18 bg-card px-3 py-2 shadow-icon-button">
        <span className="text-mini font-bold tracking-t06em text-soft">
          PAIRS FOUND · {pairsFound} OF {pairCount}
        </span>
        <div aria-hidden="true" className="mt-1.5 grid grid-cols-12 gap-1">
          {Array.from({ length: pairCount }, (_, index) => {
            const face = foundFaces[index];
            return face === undefined ? (
              <span key={index} className="h-7 rounded-r10 border border-dashed border-sand-edge" />
            ) : (
              <span key={index} className="grid h-7 animate-rise place-items-center rounded-r10 bg-lilac-pale text-xs font-extrabold text-violet inset-ring-2 inset-ring-violet">
                {face}
              </span>
            );
          })}
        </div>
      </div>
      {playing ? (
        <GiveUpButton timed={false} onConfirm={() => void giveUp()} />
      ) : (
        <GameResult play={play} details={<p className="m-0 text-center text-sm">{board.moves} moves</p>} />
      )}
    </>
  );
}

/** The design's card back: white sparkles and a soft heart on lilac. */
const CardBack = () => (
  <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 60 60">
    <g className="fill-card stroke-card" strokeLinecap="round" strokeWidth="1.2">
      <path d="M14 12l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
      <path d="M45 44l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
      <circle cx="47" cy="14" r="1.2" />
      <circle cx="12" cy="46" r="1.2" />
    </g>
    <path d="M30 25c-2-3-7-2-6 2 .5 2.5 6 6 6 6s5.5-3.5 6-6c1-4-4-5-6-2z" className="fill-card/60" />
  </svg>
);
