import { useCountdownSounds } from "../../lib/feedback/useCountdownSounds";
import { BotChip } from "../BotChip";
import { gameInfo } from "../../games/gameInfo";
import { ordinal } from "../../lib/dates";
import type { Match } from "../faceOffApi";
import { clockText } from "./useNow";

/** The 3-2-1 before a round (design M1; D6 for duels draws its own VS intro). */
export function Countdown({ match, msLeft }: { match: Match; msLeft: number }) {
  useCountdownSounds(msLeft);
  const duel = match.kind === "duel";
  const opponent = match.players.find((p) => !p.isMe);
  const game = (gameInfo(match.gameId)?.name ?? "").toUpperCase();
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <span className="s font-bold tracking-t08em text-forest">{duel ? `${game} · BEST OF ${match.roundCount}` : `ROUND ${match.currentRound} OF ${match.roundCount} · ${game}`}</span>
      {duel && match.currentRound === 1 && opponent !== undefined && (
        <div className="flex items-center gap-3">
          <b>You</b>
          <span className="rounded-full bg-amber px-3 py-1 font-extrabold ring-2 ring-ink">VS</span>
          <b>{opponent.name}</b>
        </div>
      )}
      <b aria-live="assertive" key={Math.ceil(msLeft / 1000)} className="pop grid h-37.5 w-37.5 place-items-center rounded-full bg-card text-size-84 font-extrabold shadow-tab-bar">
        {Math.max(1, Math.ceil(msLeft / 1000))}
      </b>
      <p className="t text-forest">{duel ? `Round ${match.currentRound} starts.` : "Get ready."} Your phone vibrates on Go.</p>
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
  if (duel && me !== undefined && them !== undefined) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center gap-3">
        <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">
          ROUND {last.round} OF {match.roundCount}
        </span>
        <h2 className="m-0 text-heading font-extrabold">{`${winner?.isMe === true ? "You" : (winner?.name ?? "")} won round ${last.round}`}</h2>
        <b className="text-big">
          {wins(me.name)} : {wins(them.name)}
        </b>
        <span className="rounded-full bg-card px-3 py-1 text-xs font-bold shadow-icon-button">
          {match.status === "finished" ? "RESULTS IN" : match.currentRound === match.roundCount ? "DECIDING ROUND IN" : "NEXT ROUND IN"} {clockText(msLeft)}
        </span>
      </section>
    );
  }
  const before = placesBefore(match);
  return (
    <section className="flex flex-col gap-2.5 pt-6">
      <h2 className="h">Round {last.round} complete</h2>
      <div aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: match.roundCount }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-tag ${i < last.round ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
      <ol aria-label={`Places after round ${last.round}`} className="m-0 flex list-none flex-col gap-2 p-0">
        {match.standings.map((row) => {
          const isMe = row.name === me?.name;
          const move = (before.get(row.name) ?? row.place) - row.place;
          return (
            <li key={row.name} className={`lr ${isMe ? "me" : ""}`}>
              <span className={`pill shadow-none ${row.place <= 2 ? "k" : ""}`}>{row.place}</span>
              <span className="grow flex items-center gap-1.5">
                {isMe ? "You" : row.name}
                {match.players.some((p) => p.isBot && p.name === row.name) && <BotChip />}
              </span>
              <span className="text-xs text-muted">{ordinal(last.places.find((p) => p.name === row.name)?.place ?? 0)} this round</span>
              {move > 0 && <span className="mv rounded-full bg-mint-pale px-1.5 py-0.25 text-mini font-extrabold text-green-deep">+{move}</span>}
              {move < 0 && <span className="rounded-full bg-blush px-1.5 py-0.25 text-mini font-extrabold text-down">{move}</span>}
            </li>
          );
        })}
      </ol>
      <div className="card items-center bg-mint">
        <span className="s font-bold text-forest">{match.status === "finished" ? "RESULTS IN" : "NEXT ROUND IN"}</span>
        <b className="text-size-34 tabular-nums">{clockText(msLeft)}</b>
      </div>
    </section>
  );
}

/**
 * Each player's overall place before the last round, by the same rule as the server (lowest
 * total of round places, then more 1sts, then the latest round), so the list can show who moved.
 */
function placesBefore(match: Match): Map<string, number> {
  const earlier = match.rounds.slice(0, -1);
  if (earlier.length === 0) return new Map();
  const rows = match.standings.map((s) => {
    const places = earlier.map((r) => r.places.find((p) => p.name === s.name)?.place ?? match.players.length);
    return { name: s.name, total: places.reduce((a, b) => a + b, 0), wins: places.filter((p) => p === 1).length, last: places.at(-1) ?? 0 };
  });
  rows.sort((a, b) => a.total - b.total || b.wins - a.wins || a.last - b.last);
  return new Map(rows.map((r, i) => [r.name, i + 1]));
}
