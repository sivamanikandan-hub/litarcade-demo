import { CheckIcon } from "../../design-system";
import { GAMES_INFO } from "../../games/gameInfo";

/**
 * "Today's run": a dashed track with a stop for each of the 8 games. Played stops are ticked,
 * the next one is large. Purely a picture of `played`; the list below it is the real control.
 */
export function RunTrack({ played, nextId }: { played: readonly string[]; nextId: string | null }) {
  return (
    <ol aria-label={`${played.length} of 8 games played`} className="relative m-0 flex list-none items-center justify-between px-1 py-1">
      <span aria-hidden="true" className="absolute inset-x-3 top-1/2 border-t-2 border-dashed border-forest/30" />
      {GAMES_INFO.map((game) => {
        const done = played.includes(game.id);
        const next = game.id === nextId;
        return (
          <li key={game.id} aria-label={`${game.name}: ${done ? "played" : next ? "up next" : "not played yet"}`} className="relative">
            {done ? (
              <span className={`grid size-7 place-items-center rounded-full ring-2 ring-ink ${game.colourClass}`}>
                <CheckIcon size={13} />
              </span>
            ) : next ? (
              <span className={`grid size-10 place-items-center rounded-full text-base font-extrabold ring-3 ring-ink motion-safe:animate-bounce ${game.colourClass}`}>{game.name[0]}</span>
            ) : (
              <span className="grid size-6 place-items-center rounded-full bg-card text-tiny font-bold text-soft shadow-icon-button">{game.name[0]}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
