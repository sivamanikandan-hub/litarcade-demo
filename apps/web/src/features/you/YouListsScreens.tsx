import { CheckIcon, LoadingLine, SubScreen } from "../../design-system";
import { gameInfo } from "../../games/gameInfo";
import { formatDuration } from "../../lib/formatDuration";
import { formatNumber, formatPlayerDate, ordinal } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { youExtrasApi } from "./youExtrasApi";

const ROW = "flex flex-col gap-1 rounded-tab bg-card px-3 py-2.5 text-sm shadow-icon-button";

/** Each milestone bar has its own colour, as in the design (Y5). */
const MILESTONE_FILLS = ["meter-fill-amber", "meter-fill-green-deep", "meter-fill-ink", "meter-fill-game-acrossdown"];

/** Milestones (prototype Y5): long goals with the next reward. */
export function MilestonesScreen() {
  const data = useLoad(youExtrasApi.milestones);
  return (
    <SubScreen title="Milestones">
      {data.state.status !== "ready" ? (
        <LoadingLine failed={data.state.status === "failed"} what="your milestones" />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {data.state.data.rows.map((m, i) => (
            <li key={m.id} className={ROW}>
              <span className="flex justify-between">
                <b>{m.label}</b>
                <span className="tabular-nums">
                  {formatNumber(m.value)} / {formatNumber(m.goal)}
                </span>
              </span>
              <meter className={`h-2.5 w-full meter-bar ${MILESTONE_FILLS[i % MILESTONE_FILLS.length]}`} min={0} max={m.goal} value={m.value} aria-label={`${m.label} progress`} />
              <span className="text-xs text-muted">Next reward {m.reward}</span>
            </li>
          ))}
          {data.state.data.done.map((m) => (
            <li key={m.id} className="flex items-center gap-2 rounded-tab bg-mint-pale px-3 py-2.5 text-sm font-bold text-green-deep">
              <CheckIcon size={16} /> {m.label} · Completed
            </li>
          ))}
        </ul>
      )}
    </SubScreen>
  );
}

/** Game stats: played, solved and best time per daily game. */
export function GameStatsScreen() {
  const data = useLoad(youExtrasApi.stats);
  return (
    <SubScreen title="Game stats">
      {data.state.status !== "ready" ? (
        <LoadingLine failed={data.state.status === "failed"} what="your stats" />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {data.state.data.games.map((g) => (
            <li key={g.gameId} className={ROW}>
              <b>{gameInfo(g.gameId)?.name}</b>
              <span className="flex justify-between text-xs">
                <span>{g.played} played</span>
                <span>{g.solved} solved</span>
                <span>Best {formatDuration(g.bestTimeMs)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </SubScreen>
  );
}

/** Face-Off history: duel wins and losses, and recent matches with your place. Places only. */
export function FaceOffHistoryScreen() {
  const data = useLoad(youExtrasApi.faceOffHistory);
  return (
    <SubScreen title="Face-Off history">
      {data.state.status !== "ready" ? (
        <LoadingLine failed={data.state.status === "failed"} what="your Face-Off history" />
      ) : (
        <>
          <p className="m-0 flex justify-between rounded-card bg-amber px-3 py-2.5 font-bold shadow-card">
            Duels <span>
              {data.state.data.duels.wins} W · {data.state.data.duels.losses} L
            </span>
          </p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {data.state.data.matches.map((m) => (
              <li key={m.id} className={ROW}>
                <span className="flex justify-between">
                  <b>{m.kind === "duel" ? `Duel vs ${m.against ?? ""}` : `Room of ${m.players}`}</b>
                  <b>{ordinal(m.place)}</b>
                </span>
                <span className="text-xs text-muted">
                  {gameInfo(m.gameId)?.name} · {formatPlayerDate(m.date)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </SubScreen>
  );
}
