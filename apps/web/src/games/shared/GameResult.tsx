import { assetUrl } from "../../lib/assetUrl";
import { useState, type ReactNode } from "react";
import type { PlayView } from "../../api/gamesApi";
import { ArrowIcon, ButtonLink, FlameIcon, NameWithStreak, PlayerAvatar, Segmented, ShareIcon, Sunburst } from "../../design-system";
import { formatHeroDate, ordinal } from "../../lib/dates";
import { formatDuration } from "../../lib/formatDuration";
import { useLoad } from "../../lib/useLoad";
import { GAMES_INFO, gameInfo, playPath } from "../gameInfo";
import { usePlaySource } from "./playSource";
import { getPodium, type Podium, type PodiumScope } from "./resultApi";
import { shareText } from "./share";

const SCOPES = [
  { id: "friends", label: "Friends" },
  { id: "lit_arcade", label: "Lit Arcade" },
  { id: "global", label: "Global" },
] as const satisfies readonly { id: PodiumScope; label: string }[];

/** Streak rule (Jan, 15 Dec 2026): any 3 games a day. */
const GAMES_FOR_STREAK = 3;

/**
 * Today's game is over (prototype S4, S4B, S4C, S5): the result on a sunburst, the podium for
 * Friends, Lit Arcade or Global, today's progress, and the next game. `headline` is the
 * game's own big result ("4/6", "9 words"); `line` sits under it (the answer, the time).
 * Celebrate motion (level 3) is used on results only.
 */
export function GameResult(props: { play: PlayView<unknown>; headline?: string; line?: string; details?: ReactNode }) {
  // In a Face-Off round or a guest's puzzle there are no solo boards: the source decides what shows.
  const source = usePlaySource();
  if (source !== null) return source.renderResult(props.play, props.headline);
  return <SoloResult {...props} />;
}

function SoloResult({ play, headline, line, details }: { play: PlayView<unknown>; headline?: string | undefined; line?: string | undefined; details?: ReactNode }) {
  const [scope, setScope] = useState<PodiumScope>("friends");
  const podium = useLoad(() => getPodium(play.gameId, scope), `${play.gameId}|${scope}`);
  if (play.result === null) return null;
  const game = gameInfo(play.gameId);
  const { score, solved, durationMs } = play.result;
  const big = headline ?? String(score);
  const subline = line ?? `${play.endReason === "gave_up" ? "Gave up" : solved ? "Solved" : "Game over"} · ${formatDuration(durationMs)}`;
  const played = podium.state.status === "ready" ? podium.state.data.today.playedGameIds : [];
  const next = GAMES_INFO.find((g) => g.id !== play.gameId && !played.includes(g.id));

  return (
    <div className="flex flex-col gap-2.5 motion-safe:animate-rise">
      <Sunburst tone={solved ? "mint" : "lilac"}>
        <div className="flex items-center justify-between px-3 pt-3">
          <span className="rounded-full bg-ink px-2.5 py-1 text-mini font-bold tracking-wider text-card">{(game?.name ?? "").toUpperCase()} · TODAY</span>
          <span className="text-xs font-bold">{formatHeroDate(play.date)}</span>
        </div>
        <div className="flex flex-col items-center px-3 pt-3 pb-3">
          <b className="text-big">{big}</b>
          <span className="text-sm font-bold">{subline}</span>
          {podium.state.status === "ready" && (
            <span className="mt-2 flex gap-1.5">
              <span className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-bold ring-2 ring-ink">
                <span className="text-kyn-red">
                  <FlameIcon size={13} />
                </span>
                {podium.state.data.today.streakDays} days
              </span>
              {podium.state.data.myPlace !== null && <span className="rounded-full bg-card px-2.5 py-1 text-xs font-bold ring-2 ring-ink">{ordinal(podium.state.data.myPlace)} today</span>}
            </span>
          )}
        </div>
      </Sunburst>
      <Sunburst>
        <div className="flex items-center justify-between gap-2 px-3 pt-3">
          <Segmented label="Board" size="small" options={SCOPES} value={scope} onChange={setScope} />
          {podium.state.status === "ready" && podium.state.data.myPlace !== null && <b className="text-xs whitespace-nowrap">You: {ordinal(podium.state.data.myPlace)}</b>}
        </div>
        {podium.state.status === "ready" ? <PodiumFigures podium={podium.state.data} /> : <p className="m-0 px-3 py-10 text-center text-sm">Loading…</p>}
      </Sunburst>
      {podium.state.status === "ready" && <TodaySummary podium={podium.state.data} />}
      {details}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => void shareText(`I ${solved ? "solved" : "played"} ${game?.name ?? "today's game"} in ${formatDuration(durationMs)} on Lit Arcade. Can you beat it?`)}
          className="flex min-h-13 items-center gap-2 rounded-button bg-card px-4 font-bold shadow-card"
        >
          <ShareIcon /> Share
        </button>
        {next !== undefined ? (
          <ButtonLink to={playPath(next.id)}>
            Next game: {next.name} <ArrowIcon />
          </ButtonLink>
        ) : (
          <ButtonLink to="/">Back to Home</ButtonLink>
        )}
      </div>
    </div>
  );
}

function PodiumFigures({ podium }: { podium: Podium }) {
  const [first, second, third] = podium.top;
  return (
    <ol aria-label="Top 3 today" className="m-0 flex list-none items-end justify-center gap-1 px-2 pt-2 pb-3">
      {[second, first, third].map(
        (row) =>
          row !== undefined && (
            <li key={row.place} className={`flex w-1/3 flex-col items-center ${row.place === 1 ? "" : "pb-2"}`}>
              {row.poseId !== null ? <img src={assetUrl(`looks/poses/${row.poseId}.webp`)} alt="" className={`object-contain ${row.place === 1 ? "h-32" : "h-24"}`} /> : <PlayerAvatar avatarId={row.avatarId} backgroundId="meadow" label="" />}
              <span className="mt-1 rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">{ordinal(row.place)}</span>
              <b className="max-w-full truncate text-xs">
                <NameWithStreak name={row.isMe ? "You" : row.name} streakDays={row.streakDays} />
              </b>
              <span className="text-mini font-bold tabular-nums">{formatDuration(row.durationMs)}</span>
            </li>
          ),
      )}
    </ol>
  );
}

function TodaySummary({ podium }: { podium: Podium }) {
  const { played, streakDays, streakCountedToday } = podium.today;
  return (
    <div className="flex flex-col gap-1 rounded-card bg-card px-3.5 py-2.5 text-sm shadow-card">
      <div className="flex justify-between">
        <span>Games played today</span>
        <b>{played} of 8</b>
      </div>
      <div className="flex justify-between">
        <span>Streak</span>
        <b>{streakCountedToday ? `Day ${streakDays} kept` : `${Math.max(GAMES_FOR_STREAK - played, 1)} more to keep it`}</b>
      </div>
    </div>
  );
}
