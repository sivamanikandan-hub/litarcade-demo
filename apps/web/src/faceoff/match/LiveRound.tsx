import { BotChip } from "../BotChip";
import { useEffect, useState } from "react";
import { InitialsAvatar } from "../../design-system";
import { GAME_CATALOG } from "../../games/catalog";
import { gameInfo } from "../../games/gameInfo";
import { PlaySourceProvider } from "../../games/shared/playSource";
import { faceOffApi, type LiveLane, type Match } from "../faceOffApi";
import { clockText } from "./useNow";

/** How often the live lane refreshes during a round. */
const LANE_REFRESH_MS = 1_500;

/**
 * A live round (prototype V6 for rooms, D7 for duels): the round clock, a live lane of who is
 * furthest along (display only: places come from the game's checklist when the round ends),
 * and the game itself, the same screen as the daily game.
 */
export function LiveRound({ match, msLeft, onPlayEnded }: { match: Match; msLeft: number; onPlayEnded: () => void }) {
  const lane = useLiveLane(match.id, match.currentRound);
  const Screen = GAME_CATALOG.find((g) => g.id === match.gameId)?.Screen;
  const others = lane.filter((p) => p.finished).length;
  return (
    <>
      <section aria-label="Round" className="flex flex-col gap-2 rounded-hero bg-mint-light px-3 py-2.5 shadow-card">
        <div className="flex flex-col items-center">
          <span className="text-mini font-bold tracking-widest">
            ROUND {match.currentRound} OF {match.roundCount} · {(gameInfo(match.gameId)?.name ?? "").toUpperCase()}
          </span>
          <b role="timer" aria-label="Time left in this round" className="text-hero tabular-nums">
            {clockText(msLeft)}
          </b>
        </div>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-mini text-card">
            <span className="size-1.5 rounded-full bg-mint" />
            LIVE
          </span>
          <span>
            {match.players.length} PLAYERS · {others} FINISHED
          </span>
        </div>
        <ol aria-label="Live lane" className="m-0 flex list-none justify-around p-0">
          {[...lane]
            .sort((a, b) => b.progress - a.progress)
            .map((p) => (
              <li key={p.name} className="flex flex-col items-center gap-0.5 transition-transform duration-(--motion-move)">
                <InitialsAvatar name={p.name} size="small" />
                {match.players.some((x) => x.isBot && x.name === p.name) && <BotChip />}
                <span className="text-mini font-bold">{p.finished ? "Done" : `${Math.round(p.progress * 100)}%`}</span>
              </li>
            ))}
        </ol>
      </section>
      {Screen !== undefined && (
        <PlaySourceProvider key={match.currentRound} kind="round" basePath={faceOffApi.roundBase(match.id, match.currentRound)} onEnded={onPlayEnded} renderResult={roundDone}>
          <Screen />
        </PlaySourceProvider>
      )}
    </>
  );
}

/** Your part of the round is over; the others may still be playing. */
function roundDone(_play: unknown, headline: string | undefined) {
  return (
    <p className="m-0 rounded-card bg-mint-pale px-3.5 py-3 text-center text-sm font-bold text-green-deep">{headline !== undefined && `${headline} · `}You're done. Places show when the round ends.</p>
  );
}

function useLiveLane(matchId: string, round: number): LiveLane {
  const [lane, setLane] = useState<LiveLane>([]);
  useEffect(() => {
    let active = true;
    const refresh = () =>
      faceOffApi.live(matchId, round).then(
        (answer) => active && setLane(answer.lane),
        () => undefined,
      );
    void refresh();
    const timer = window.setInterval(() => void refresh(), LANE_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [matchId, round]);
  return lane;
}
