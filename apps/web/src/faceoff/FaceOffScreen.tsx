import { BotNotice } from "./BotChip";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowIcon, LinkIcon, SearchIcon, TabScreen } from "../design-system";
import { GAMES_INFO } from "../games/gameInfo";

/**
 * Face-Off tab (prototype V1): host a room, join with a code, find a public room, or a
 * 1 vs 1 duel. Places only, never Lit Coins (Jan, 10 Dec 2026). All 8 games.
 */
export function FaceOffScreen() {
  return (
    <TabScreen title="Face-Off" brand badge="Face-Off">
      <BotNotice />
      <section className="flex flex-col gap-2.5 overflow-hidden rounded-hero bg-mint px-3 pt-3 pb-3.5 shadow-card">
        <ul aria-label="Face-Off games" className="-mx-3 m-0 flex list-none gap-2 overflow-x-auto px-3 pb-1">
          {GAMES_INFO.map((game) => (
            <li key={game.id} className="flex flex-none items-center gap-1.5 rounded-tab bg-card px-2 py-1.5 text-chip font-bold shadow-icon-button">
              <span aria-hidden="true" className={`grid size-6 place-items-center rounded-tag text-xs font-extrabold ${game.colourClass}`}>
                {game.name[0]}
              </span>
              {game.name}
            </li>
          ))}
        </ul>
        <h2 className="m-0 text-center text-big font-extrabold">Face-Off</h2>
        <p className="m-0 text-center text-sm text-forest">Same puzzle, same time, one winner.</p>
        <div className="flex justify-center gap-1.5">
          {["2 to 10 players", "8 games", "1 to 5 min"].map((fact) => (
            <span key={fact} className="rounded-full bg-card px-2.5 py-1 text-xs font-bold">
              {fact}
            </span>
          ))}
        </div>
        <Link to="/face-off/host" className="flex items-center gap-3 rounded-card bg-ink px-4 py-3 text-card no-underline">
          <span className="flex flex-1 flex-col">
            <b className="text-title">Host a game</b>
            <span className="text-xs">Choose a game, then invite friends</span>
          </span>
          <span className="grid size-10 place-items-center rounded-full bg-amber text-ink">
            <ArrowIcon />
          </span>
        </Link>
      </section>
      <HubRow to="/face-off/join" tone="bg-game-acrossdown" icon={<LinkIcon />} title="Join with a code" line="Enter a room code" />
      <HubRow to="/face-off/find" tone="bg-game-stackd" icon={<SearchIcon />} title="Find a game" line="Browse public rooms" live />
      <HubRow to="/duel" tone="bg-card" icon={<b className="text-kyn-red">VS</b>} title="1 vs 1" line="Challenge a friend or get matched" />
      <ol className="m-0 grid list-none grid-cols-3 gap-1 rounded-card bg-card p-3 text-center shadow-card">
        {["Pick a game", "Invite friends", "Top place wins"].map((step, i) => (
          <li key={step} className="flex flex-col items-center gap-1 text-xs font-semibold">
            <span className={`grid size-6 place-items-center rounded-full text-xs font-bold ${["bg-amber", "bg-game-acrossdown", "bg-mint"][i]}`}>{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </TabScreen>
  );
}

function HubRow({ to, tone, icon, title, line, live = false }: { to: string; tone: string; icon: ReactNode; title: string; line: string; live?: boolean }) {
  return (
    <Link to={to} className={`flex min-h-16 items-center gap-3 rounded-card px-3 py-2.5 text-ink no-underline shadow-card ${tone}`}>
      <span className="grid size-10 flex-none place-items-center rounded-tab bg-card">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b>{title}</b>
        <span className="text-xs">{line}</span>
      </span>
      {live && (
        <span className="flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">
          <span className="size-1.5 rounded-full bg-mint" />
          LIVE
        </span>
      )}
      <span className="grid size-8 place-items-center rounded-full bg-card/70">
        <ArrowIcon size={16} />
      </span>
    </Link>
  );
}
