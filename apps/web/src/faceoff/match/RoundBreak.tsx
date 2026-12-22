import { BotChip } from "../BotChip";
import { gameInfo } from "../../games/gameInfo";
import { ordinal } from "../../lib/dates";
import type { Match } from "../faceOffApi";
import { clockText } from "./useNow";

/** The 3-2-1 before a round (prototype M1, D6 for duels). */
export function Countdown({ match, msLeft }: { match: Match; msLeft: number }) {
  const duel = match.kind === "duel";
  const opponent = match.players.find((p) => !p.isMe);
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">
        {duel
          ? `${(gameInfo(match.gameId)?.name ?? "").toUpperCase()} · BEST OF ${match.roundCount}`
          : `ROUND ${match.currentRound} OF ${match.roundCount} · ${(gameInfo(match.gameId)?.name ?? "").toUpperCase()}`}
      </span>
      {duel && match.currentRound === 1 && opponent !== undefined && (
        <div className="flex items-center gap-3">
          <b>You</b>
          <span className="rounded-full bg-amber px-3 py-1 font-extrabold ring-2 ring-ink">VS</span>
          <b>{opponent.name}</b>
        </div>
      )}
      <b aria-live="assertive" className="grid size-28 place-items-center rounded-full bg-card text-big ring-3 ring-ink motion-safe:animate-rise" key={Math.ceil(msLeft / 1000)}>
        {Math.max(1, Math.ceil(msLeft / 1000))}
      </b>
      <p className="m-0 text-sm font-semibold">{duel ? `Round ${match.currentRound} starts.` : "Get ready."} Your phone vibrates on Go.</p>
    </section>
  );
}

/** Between rounds (prototype M4 for rooms, D8 for duels): who placed where, and the next round's countdown. */
export function BetweenRounds({ match, msLeft }: { match: Match; msLeft: number }) {
  const last = match.rounds.at(-1);
  if (last === undefined) return null;
  const winner = last.places.find((p) => p.place === 1);
  const duel = match.kind === "duel";
  const wins = (name: string) => match.standings.find((s) => s.name === name)?.roundWins ?? 0;
  const me = last.places.find((p) => p.isMe);
  const them = last.places.find((p) => !p.isMe);
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3">
      <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">
        ROUND {last.round} OF {match.roundCount}
      </span>
      <h2 className="m-0 text-heading font-extrabold">{duel ? `${winner?.isMe === true ? "You" : (winner?.name ?? "")} won round ${last.round}` : `Round ${last.round} complete`}</h2>
      {duel && me !== undefined && them !== undefined ? (
        <b className="text-big">
          {wins(me.name)} : {wins(them.name)}
        </b>
      ) : (
        <ol aria-label={`Round ${last.round} places`} className="m-0 flex w-full list-none flex-col gap-1.5 p-0">
          {match.standings.map((row) => (
            <li key={row.name} className={`flex items-center gap-2.5 rounded-card px-3 py-2 text-sm shadow-card ${row.name === me?.name ? "bg-cream ring-2 ring-ink" : "bg-card"}`}>
              <b className="w-8">{ordinal(row.place)}</b>
              <span className="flex flex-1 items-center gap-1.5 font-semibold">
                {row.name === me?.name ? "You" : row.name}
                {match.players.some((p) => p.isBot && p.name === row.name) && <BotChip />}
              </span>
              <span className="text-xs text-muted">{ordinal(last.places.find((p) => p.name === row.name)?.place ?? 0)} this round</span>
            </li>
          ))}
        </ol>
      )}
      <span className="rounded-full bg-card px-3 py-1 text-xs font-bold shadow-icon-button">
        {match.status === "finished" ? "RESULTS IN" : duel && match.currentRound === match.roundCount ? "DECIDING ROUND IN" : "NEXT ROUND IN"} {clockText(msLeft)}
      </span>
    </section>
  );
}
