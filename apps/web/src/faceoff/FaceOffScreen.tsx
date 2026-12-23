import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowIcon, GameIcon, LinkIcon, SearchIcon, TabScreen } from "../design-system";
import { GAMES_INFO } from "../games/gameInfo";
import { BotNotice } from "./BotChip";

/**
 * Face-Off tab (design V1): host a room, join with a code, find a public room, or a 1 vs 1 duel.
 * Places only, never Lit Coins (Jan, 10 Dec 2026). All 8 games. In this demo the other players
 * are bots, and every one is labelled "Bot" wherever it appears.
 */
export function FaceOffScreen() {
  return (
    <TabScreen title="Face-Off" brand badge="Face-Off">
      <section className="flex flex-col items-center gap-2.5 overflow-hidden rounded-3xl bg-mint px-3.5 pt-3.5 pb-4 shadow-card">
        <GameMarquee />
        <h2 className="m-0 mt-0.5 text-size-32 leading-x1-1 font-extrabold">Face-Off</h2>
        <p className="m-0 -mt-1.5 text-chip text-forest">Same puzzle, same time, one winner.</p>
        <div className="flex gap-1.5">
          {["2 to 10 players", "8 games", "1 to 5 min"].map((fact) => (
            <span key={fact} className="pill">
              {fact}
            </span>
          ))}
        </div>
        <Link to="/face-off/host" className="btn min-h-15.5 justify-between py-0 pr-2.5 pl-4.5">
          <span className="flex flex-col items-start">
            <span className="text-title">Host a game</span>
            <span className="text-size-11-5 font-medium text-off">Choose a game, then invite friends</span>
          </span>
          <span className="grid h-10.5 w-10.5 place-items-center rounded-full bg-amber text-ink">
            <ArrowIcon />
          </span>
        </Link>
      </section>
      <HubRow to="/face-off/join" tone="bg-game-acrossdown" icon={<LinkIcon />} title="Join with a code" line="Enter a room code" />
      <HubRow
        to="/face-off/find"
        tone="bg-game-stackd"
        icon={<SearchIcon />}
        title="Find a game"
        line="Browse public rooms"
        end={
          <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.75 text-tiny font-bold text-card">
            <span className="h-1.5 w-1.5 rounded-full bg-live-green" />
            LIVE
          </span>
        }
      />
      <HubRow
        to="/duel"
        tone="bg-card"
        icon={<span className="grid size-10 place-items-center rounded-xl bg-ink text-sm font-extrabold text-amber">VS</span>}
        title="1 vs 1"
        line="Challenge a friend or get matched"
        quiet
      />
      <ol className="card m-0 list-none flex-row px-2 py-3">
        {["Pick a game", "Invite friends", "Top place wins"].map((step, i) => (
          <li key={step} className="flex flex-1 flex-col items-center gap-1">
            <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${["bg-amber", "bg-game-acrossdown", "bg-mint"][i]}`}>{i + 1}</span>
            <span className="text-xs font-semibold">{step}</span>
          </li>
        ))}
      </ol>
      <BotNotice />
    </TabScreen>
  );
}

/** The 8 games drifting past, twice in a row so the loop has no gap. */
function GameMarquee() {
  return (
    <div aria-hidden="true" className="marq anim-duration-24 flex w-max gap-2">
      {[...GAMES_INFO, ...GAMES_INFO].map((game, i) => (
        <span key={`${game.id}-${i}`} className="flex flex-none items-center gap-1.5 rounded-r14 bg-card py-1.25 pr-2.5 pl-1.25 shadow-icon-button">
          <span className={`grid h-7 w-7 flex-none place-items-center rounded-lg text-ink ${game.colourClass}`}>
            <GameIcon gameId={game.id} size={14} />
          </span>
          <b className="text-xs whitespace-nowrap">{game.name}</b>
        </span>
      ))}
    </div>
  );
}

interface HubRowProps {
  readonly to: string;
  readonly tone: string;
  readonly icon: ReactNode;
  readonly title: string;
  readonly line: string;
  /** Replaces the arrow (the LIVE tag on Find a game). */
  readonly end?: ReactNode;
  /** White row: grey line and a sage arrow, as drawn for 1 vs 1. */
  readonly quiet?: boolean;
}

function HubRow({ to, tone, icon, title, line, end, quiet = false }: HubRowProps) {
  return (
    <Link to={to} className={`lr px-3 py-2.5 text-ink no-underline ${tone}`}>
      <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-card">{icon}</span>
      <span className="grow">
        <b className="block">{title}</b>
        <span className={`text-xs font-medium ${quiet ? "text-muted" : ""}`}>{line}</span>
      </span>
      {end ?? (
        <span className={`grid h-7.5 w-7.5 place-items-center rounded-full ${quiet ? "bg-sage" : "bg-card/70"}`}>
          <ArrowIcon size={14} />
        </span>
      )}
    </Link>
  );
}
