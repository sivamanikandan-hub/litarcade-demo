import { assetUrl } from "../../lib/assetUrl";
import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpIcon, CrownIcon, NameWithStreak, PlayerAvatar, Segmented, Sunburst, TabScreen, TrophyIcon } from "../../design-system";
import { formatNumber, ordinal } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { getRank, type RankData, type RankPeriod, type RankRow } from "./rankApi";

const PERIODS = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
] as const satisfies readonly { id: RankPeriod; label: string }[];

/** What a board's number means. One place to change when Jan decides what the weekly board ranks by. */
export const RANK_UNIT = "pts";

/**
 * Rank tab (prototype R1, RW, R2, R4): Today or Week, for everyone or friends.
 * Podium of the top 3 on the sunburst, then the list with the player's own row highlighted,
 * and a nudge saying how far they are from the next place. "All time" was dropped (22 Dec).
 */
export function RankScreen() {
  const [period, setPeriod] = useState<RankPeriod>("today");
  const [scope, setScope] = useState("global");
  const rank = useLoad(() => getRank(period, scope), `${period}|${scope}`);

  return (
    <TabScreen title="Rank">
      <Segmented label="Time period" options={PERIODS} value={period} onChange={setPeriod} />
      {rank.state.status === "ready" && <Segmented label="Who to rank against" size="small" options={rank.state.data.scopes} value={scope} onChange={setScope} />}
      {rank.state.status === "loading" && <p className="text-muted">Loading…</p>}
      {rank.state.status === "failed" && <p>We couldn't load the board.</p>}
      {rank.state.status === "ready" && <Board data={rank.state.data} />}
    </TabScreen>
  );
}

function Board({ data }: { data: RankData }) {
  const scopeLabel = data.scopes.find((s) => s.id === data.scope)?.label ?? "";
  const top = data.rows.slice(0, 3);
  const me = data.rows.find((r) => r.isMe);
  const listed = data.rows.slice(3, 7);
  return (
    <>
      {data.lastWeeksChamp !== null && (
        <div className="flex items-center gap-3 rounded-card bg-card px-3 py-2.5 ring-2 ring-ink">
          <CrownIcon />
          <span className="flex flex-col">
            <span className="text-tiny font-bold tracking-widest text-soft">LAST WEEK'S CHAMP</span>
            <b className="text-sm">
              {data.lastWeeksChamp.name} · {formatNumber(data.lastWeeksChamp.points)} {RANK_UNIT}
            </b>
          </span>
        </div>
      )}
      <Sunburst>
        <div className="flex items-center justify-between px-3 pt-3">
          <span className="rounded-full bg-ink px-2.5 py-1 text-mini font-bold tracking-wider text-card">
            {data.period === "today" ? "TODAY" : "THIS WEEK"} · {scopeLabel.toUpperCase()}
          </span>
          <span className="text-xs font-bold">{data.period === "today" ? "Resets at midnight" : "Ends Sunday night"}</span>
        </div>
        <ol aria-label="Top 3" className="m-0 flex list-none items-end justify-center gap-1 px-2 pt-2 pb-3">
          {[top[1], top[0], top[2]].map((row) => row !== undefined && <PodiumSpot key={row.place} row={row} />)}
        </ol>
      </Sunburst>
      {data.weeklyRewards.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.weeklyRewards.map((reward) => (
            <span key={reward} className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-bold">
              <TrophyIcon /> {reward}
            </span>
          ))}
        </div>
      )}
      <ol aria-label="Board" className="m-0 flex list-none flex-col gap-1.5 p-0">
        {listed.map((row) => (
          <BoardRow key={row.place} row={row} />
        ))}
        {me !== undefined && me.place > 7 && <BoardRow row={me} />}
      </ol>
      {data.nudge !== null && me !== undefined && (
        <div className="flex items-center gap-3 rounded-card bg-mint px-3 py-3 shadow-card">
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="text-sm">
              {formatNumber(data.nudge.gap)} {RANK_UNIT} to pass {data.nudge.name}
            </b>
            <span className="text-xs">One more game could put you {ordinal(data.nudge.place)}</span>
          </span>
          <Link to="/" className="flex min-h-11 items-center rounded-button bg-ink px-4 font-bold text-card no-underline">
            Play
          </Link>
        </div>
      )}
    </>
  );
}

function PodiumSpot({ row }: { row: RankRow }) {
  const first = row.place === 1;
  return (
    <li className={`flex w-1/3 flex-col items-center ${first ? "" : "pb-2"}`}>
      {row.poseId !== null ? (
        <img src={assetUrl(`looks/poses/${row.poseId}.webp`)} alt="" className={`object-contain drop-shadow ${first ? "h-36" : "h-28"}`} />
      ) : (
        <PlayerAvatar avatarId={row.avatarId} backgroundId="meadow" label="" />
      )}
      <span className="mt-1 rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">{ordinal(row.place)}</span>
      <b className="max-w-full truncate text-sm">
        <NameWithStreak name={row.isMe ? "You" : row.name} streakDays={row.streakDays} />
      </b>
      <span className="text-xs font-bold">
        {formatNumber(row.points)} {RANK_UNIT}
      </span>
    </li>
  );
}

function BoardRow({ row }: { row: RankRow }) {
  return (
    <li className={`flex min-h-12 items-center gap-2.5 rounded-tab px-3 py-2 shadow-icon-button ${row.isMe ? "bg-cream ring-2 ring-ink" : "bg-card"}`}>
      <b className="w-5 text-center">{row.place}</b>
      <PlayerAvatar avatarId={row.avatarId} backgroundId="meadow" size="small" label="" />
      <span className="flex min-w-0 flex-1 font-semibold">
        <NameWithStreak name={row.isMe ? "You" : row.name} streakDays={row.streakDays} />
      </span>
      <PlaceChange change={row.change} />
      <b className="min-w-11.5 text-right tabular-nums">{formatNumber(row.points)}</b>
    </li>
  );
}

/** Green up or red down arrow with how many places the row moved today (design R1). */
function PlaceChange({ change }: { change: number }) {
  if (change === 0) return <span className="w-7.5" />;
  const up = change > 0;
  return (
    <span className={`flex w-7.5 items-center gap-0.25 text-mini font-extrabold ${up ? "text-green-deep" : "text-kyn-red"}`} aria-label={up ? `Up ${change}` : `Down ${-change}`}>
      <span className={up ? "inline-flex" : "inline-flex rotate-180"}>
        <ArrowUpIcon size={11} />
      </span>
      {Math.abs(change)}
    </span>
  );
}
