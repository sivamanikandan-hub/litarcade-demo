import { BotChip } from "../BotChip";
import { Button, CrownIcon, InitialsAvatar, NameWithStreak, PlusIcon } from "../../design-system";
import { gameInfo } from "../../games/gameInfo";
import type { Match } from "../faceOffApi";
import { clockText } from "./useNow";

/** Lobby (prototype V5): room code, who's in (streak next to every name), Start. */
export function Lobby({ match, onStart }: { match: Match; onStart: () => void }) {
  const missing = match.maxPlayers - match.players.length;
  const iAmHost = match.players.some((p) => p.isMe && p.isHost);
  return (
    <>
      <section className="flex flex-col items-center rounded-hero bg-mint-light px-4 py-4 shadow-card">
        <span className="text-xs font-bold tracking-widest">ROOM CODE</span>
        <b className="text-big tracking-widest">{match.code}</b>
        <span className="text-sm">
          {gameInfo(match.gameId)?.name} · {match.roundSeconds / 60} min · {match.roundCount} {match.roundCount === 1 ? "round" : "rounds"}
        </span>
      </section>
      <h2 className="m-0 text-title font-extrabold">
        Players {match.players.length} of {match.maxPlayers}
      </h2>
      <ul aria-label="Players" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {match.players.map((p) => (
          <li key={p.name} className="flex items-center gap-2.5 rounded-card bg-card px-3 py-2 shadow-card motion-safe:animate-rise">
            <InitialsAvatar name={p.name} />
            <b className="min-w-0 flex-1 text-sm">
              <NameWithStreak name={p.isMe ? `${p.name} (you)` : p.name} streakDays={p.streakDays} />
            </b>
            {p.isBot && <BotChip />}
            {p.isHost ? (
              <span className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-bold">
                <CrownIcon size={13} /> Host
              </span>
            ) : (
              <span className="text-xs text-muted">Ready</span>
            )}
          </li>
        ))}
        {missing > 0 && (
          <li className="flex items-center gap-2 rounded-card px-3 py-2.5 text-sm font-semibold text-muted ring-2 ring-line">
            <PlusIcon /> Waiting for {missing} more {missing === 1 ? "player" : "players"}
          </li>
        )}
      </ul>
      <div className="mt-auto flex flex-col gap-1.5 pt-3">
        {iAmHost && (
          <Button disabled={match.players.length < 2} onClick={onStart}>
            Start game
          </Button>
        )}
        <p className="m-0 text-center text-xs text-muted">Starts automatically when the room is full</p>
      </div>
    </>
  );
}

/** Waiting for a friend to accept (D3), or for quick match to find someone (D4). */
export function DuelWaiting({ match, msLeft, onCancel }: { match: Match; msLeft: number; onCancel: () => void }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-amber text-hero font-extrabold ring-3 ring-ink motion-safe:animate-spin-slow">VS</span>
      <h2 className="m-0 text-heading font-extrabold">{match.quickMatch ? "Finding an opponent" : `Waiting for ${match.waitingFor ?? "your friend"}`}</h2>
      <p className="m-0 text-sm">
        {gameInfo(match.gameId)?.name}, best of {match.roundCount}. {match.quickMatch ? "Usually under 30 seconds." : "It expires if not accepted."}
      </p>
      {!match.quickMatch && <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">EXPIRES IN {clockText(msLeft)}</span>}
      <Button variant="secondary" onClick={onCancel}>
        {match.quickMatch ? "Cancel" : "Cancel challenge"}
      </Button>
    </section>
  );
}
