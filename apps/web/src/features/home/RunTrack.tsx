import { CheckIcon, GameIcon } from "../../design-system";
import { GAMES_INFO } from "../../games/gameInfo";
import { assetUrl } from "../../lib/assetUrl";

/**
 * "Today's run" (design H1): a dashed zigzag with a stop for each of the 8 games. Played stops
 * show a tick, the next game bobs with your face on a pin above it. Purely a picture of
 * `played`; the game list below is the real control.
 */
export function RunTrack({ played, nextId, myAvatar }: { played: readonly string[]; nextId: string | null; myAvatar: string }) {
  return (
    <ol aria-label={`${played.length} of 8 games played`} className="relative m-0 mt-5.5 flex h-13 list-none items-center justify-between px-0.5 py-0">
      <svg aria-hidden="true" viewBox="0 0 280 14" preserveAspectRatio="none" className="w-run-trail absolute top-1/2 right-3.5 left-3.5 -mt-1.75 h-3.5">
        <path className="hdash stroke-ink/22" d="M0 12 L40 2 L80 12 L120 2 L160 12 L200 2 L240 12 L280 2" fill="none" strokeDasharray="3 5" strokeLinecap="round" strokeWidth="2" />
      </svg>
      {GAMES_INFO.map((game, i) => {
        const done = played.includes(game.id);
        const next = game.id === nextId;
        const zig = i % 2 === 0 ? "translate-y-1.25" : "-translate-y-1.25";
        return (
          <li key={game.id} aria-label={`${game.name}: ${done ? "played" : next ? "up next" : "not played yet"}`} className={`relative ${zig}`}>
            {done ? (
              <span className={`relative grid h-7.5 w-7.5 place-items-center rounded-full text-ink shadow-node ${game.colourClass}`}>
                <GameIcon gameId={game.id} size={15} />
                <span className="absolute -right-1 -bottom-1 grid h-3.75 w-3.75 place-items-center rounded-full bg-ink text-card ring-2 ring-card">
                  <CheckIcon size={9} />
                </span>
              </span>
            ) : next ? (
              <span className="relative grid h-10 w-10 place-items-center">
                <span className="hpin absolute -top-8.5 left-1/2 z-3 -ml-3.5 flex flex-col items-center">
                  <span className="bg-sunburst-mini h-7 w-7 overflow-hidden rounded-full shadow-pin">
                    <img src={assetUrl(`looks/avatars/${myAvatar}.webp`)} alt="" className="face-crop" />
                  </span>
                  <span className="pin-tail" />
                </span>
                <span className={`buzz absolute inset-0 rounded-full ring-3 ${game.ringClass}`} />
                <span className={`hbob grid h-9 w-9 place-items-center rounded-full text-ink shadow-node-current ${game.colourClass}`}>
                  <GameIcon gameId={game.id} size={18} />
                </span>
              </span>
            ) : (
              <span className="grid h-7.5 w-7.5 place-items-center rounded-full bg-card/75 text-soft opacity-95">
                <GameIcon gameId={game.id} size={14} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
