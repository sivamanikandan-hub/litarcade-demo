import { useState } from "react";
import { CrownIcon, ProgressRing } from "../../design-system";
import { gameInfo } from "../../games/gameInfo";
import { ordinal } from "../../lib/dates";
import type { LiveLane, Match } from "../faceOffApi";
import { BotChip } from "../BotChip";
import { InfoSheet } from "./InfoSheet";
import { clockText } from "./useNow";

/** Avatar colours in the lane, one per seat, as drawn (V6). */
const TINTS = ["bg-game-acrossdown", "bg-mint", "bg-gold-light", "bg-game-one-by-one", "bg-game-sudoku", "bg-game-vowel-hunt", "bg-game-tile-match", "bg-blush", "bg-game-stackd"] as const;

/**
 * The live board above the game in a Face-Off round (design V6): Help and Rules, the round clock,
 * your live position, and a ring per player that fills as they get further. Display only: places
 * come from the game's own result when the round ends.
 */
export function LiveBoard({ match, lane, msLeft }: { match: Match; lane: LiveLane; msLeft: number }) {
  const [sheet, setSheet] = useState<"help" | "rules" | null>(null);
  const ranked = [...lane].sort((a, b) => Number(b.finished) - Number(a.finished) || b.progress - a.progress);
  const myRank = ranked.findIndex((p) => p.isMe) + 1;
  const leader = ranked[0];
  const finished = lane.filter((p) => p.finished).length;
  const game = gameInfo(match.gameId);
  const isBot = (name: string) => match.players.some((p) => p.isBot && p.name === name);
  return (
    <section aria-label="Round" className="mx-3 flex flex-none flex-col gap-2 rounded-tab-bar bg-mint px-3 py-2.5 shadow-card">
      <div className="flex items-center justify-between">
        <button type="button" className="pill px-2.5 py-1.25" onClick={() => setSheet("help")}>
          Help
        </button>
        <span className="flex flex-col items-center">
          <span className="text-tiny font-bold tracking-t06em text-forest">
            ROUND {match.currentRound} OF {match.roundCount} · {(game?.name ?? "").toUpperCase()}
          </span>
          <b role="timer" aria-label="Time left in this round" className="text-hero leading-none tabular-nums">
            {clockText(msLeft)}
          </b>
        </span>
        <button type="button" className="pill px-2.5 py-1.25" onClick={() => setSheet("rules")}>
          Rules
        </button>
      </div>
      <div className="flex items-center gap-1.5 text-mini font-bold">
        {myRank > 0 && <b className="text-lead">You're {ordinal(myRank)}</b>}
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-ink px-1.75 py-0.5 text-tiny text-card">
          <span className="h-1.5 w-1.5 rounded-full bg-live-green" />
          LIVE
        </span>
        <span>
          {lane.length} PLAYERS · {finished} FINISHED
        </span>
      </div>
      <ol aria-label="Live lane" className="m-0 flex list-none p-0">
        {lane.map((p, seat) => (
          <li key={p.name} className="flex flex-1 flex-col items-center gap-0.75">
            <ProgressRing fraction={p.finished ? 1 : p.progress} className={p.isMe ? "shadow-halo-amber" : ""}>
              {leader?.name === p.name && leader.progress > 0 && (
                <span className="absolute -top-2.25 left-1/2 -translate-x-1/2 text-amber">
                  <CrownIcon size={14} />
                </span>
              )}
              <span className={`grid h-7 w-7 place-items-center rounded-full text-chip font-extrabold ${p.isMe ? "bg-ink text-card" : `${TINTS[seat % TINTS.length] ?? "bg-mint"} text-ink`}`}>
                {p.isMe ? "Y" : p.name.charAt(0)}
              </span>
            </ProgressRing>
            <span className="text-size-10-5 font-extrabold">{p.finished ? "Done" : `${Math.round(p.progress * 100)}%`}</span>
            {isBot(p.name) && <BotChip />}
          </li>
        ))}
      </ol>
      {leader !== undefined && leader.progress > 0 && (
        <div className="rounded-xl bg-amber px-2.5 py-1.25 text-center text-xs font-bold">
          {leader.isMe ? "You're furthest ahead · keep going" : `${leader.name} is furthest ahead · ${myRank === 2 ? "you're close behind" : "you can still catch up"}`}
        </div>
      )}
      <InfoSheet open={sheet} gameId={match.gameId} onClose={() => setSheet(null)} />
    </section>
  );
}
