import { useState, type ReactNode } from "react";
import type { PlayView } from "../../api/gamesApi";
import { Link } from "react-router";
import { ArrowIcon, CloseIcon, IconButton, IconLink, ShareIcon } from "../../design-system";
import { gameReward } from "../../../../../shared/coins/coinRules";
import { formatDuration } from "../../lib/formatDuration";
import { useLoad } from "../../lib/useLoad";
import { GAMES_INFO, gameInfo, playPath } from "../gameInfo";
import { usePlaySource } from "./playSource";
import { getPodium, type Podium, type PodiumScope } from "./resultApi";
import { ResultHero } from "./result/ResultHero";
import { ResultPodium } from "./result/ResultPodium";
import { ShareSheet } from "./result/ShareSheet";

/** Streak rule (Jan, 15 Dec 2026): any 3 games a day. */
const GAMES_FOR_STREAK = 3;

interface GameResultProps {
  readonly play: PlayView<unknown>;
  /** The game's own big result ("4/6", "9 words"). */
  readonly headline?: string;
  /** Under it: the answer and time. */
  readonly line?: string;
  /** The answer, shown as tiles when the player didn't find it (KYNdicto, S5). */
  readonly revealWord?: string;
  readonly details?: ReactNode;
}

export function GameResult(props: GameResultProps) {
  // In a Face-Off round or a guest's puzzle there are no solo boards: the source decides what shows.
  const source = usePlaySource();
  if (source !== null) return source.renderResult(props.play, props.headline);
  return <SoloResult {...props} />;
}

/** "Mon, 14 Dec", as on the result card. */
const resultDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(" ", ", ");

/**
 * Today's game is over (design S4, S4B, S4C, S5): a full screen over the finished board, with the
 * result, the podium for Friends, Lit Arcade or Global, today's progress and the next game.
 * "View your board" closes it to show the board. Celebrate motion is used on results only.
 */
function SoloResult({ play, headline, line, revealWord, details }: GameResultProps) {
  const [scope, setScope] = useState<PodiumScope>("friends");
  const source = usePlaySource();
  const [open, setOpen] = useState(true);
  const [sharing, setSharing] = useState(false);
  const podium = useLoad(() => getPodium(play.gameId, scope), `${play.gameId}|${scope}`);
  if (play.result === null) return null;
  const game = gameInfo(play.gameId);
  const gameName = game?.name ?? "Today's game";
  const { score, solved, durationMs } = play.result;
  const ready = podium.state.status === "ready" ? podium.state.data : null;
  const played = ready?.today.playedGameIds ?? [];
  const next = GAMES_INFO.find((g) => g.id !== play.gameId && !played.includes(g.id));
  const big = solved || revealWord === undefined ? (headline ?? String(score)) : "So close";
  const subline = line ?? `${play.endReason === "gave_up" ? "Gave up" : solved ? "Solved" : "Game over"} · ${formatDuration(durationMs)}`;
  const streakLine = ready === null ? "" : ` · ${ready.today.streakDays}-day streak`;

  if (!open) {
    return (
      <div className="flex flex-col gap-2">
        {details}
        <button type="button" className="btn" onClick={() => setOpen(true)}>
          See your result
        </button>
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-page">
      <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
        <header className="top">
          <IconButton label="Share" onClick={() => setSharing(true)}>
            <ShareIcon />
          </IconButton>
          <span className="flex-1" />
          <IconLink label="Close result" to="/">
            <CloseIcon />
          </IconLink>
        </header>
        <main className="bd gap-2.5 pt-0.5">
          <ResultHero
            gameName={gameName}
            dateLabel={resultDate(play.date)}
            solved={solved}
            headline={big}
            line={subline}
            revealWord={solved ? undefined : revealWord}
            streakDays={ready?.today.streakDays ?? null}
            streakKept={ready?.today.streakCountedToday ?? false}
            placeToday={ready?.myPlace ?? null}
          />
          <ResultPodium podium={ready} scope={scope} onScope={setScope} />
          {ready !== null && <TodaySummary podium={ready} coins={source === null ? coinsLine(play) : null} />}
          {details}
          {next !== undefined ? (
            <Link to={playPath(next.id)} className="btn">
              Next game: {next.name} <ArrowIcon />
            </Link>
          ) : (
            <Link to="/" className="btn">
              Back to Home
            </Link>
          )}
          <button type="button" className="btn o" onClick={() => setOpen(false)}>
            View your board
          </button>
        </main>
      </div>
      <ShareSheet open={sharing} title={`${gameName} · ${resultDate(play.date)}`} line={`${headline ?? score}${streakLine}`} onClose={() => setSharing(false)} />
    </div>
  );
}

/**
 * What this game paid, from the same rule the server pays by (shared/coins/coinRules.ts).
 * Only daily games pay; Face-Off, season and guest plays don't show this line.
 */
function coinsLine(play: PlayView<unknown>): string {
  if (play.endReason === null || play.result === null) return "";
  const coins = gameReward({ endReason: play.endReason, solved: play.result.solved });
  if (coins === 0) return "None for giving up";
  return `+${coins} LC for ${play.result.solved ? "solving" : "finishing"}`;
}

function TodaySummary({ podium, coins }: { podium: Podium; coins: string | null }) {
  const { played, streakDays, streakCountedToday } = podium.today;
  return (
    <div className="flex flex-col gap-1 rounded-card bg-card px-3.5 py-2.5 text-sm shadow-card">
      {coins !== null && coins !== "" && (
        <div className="flex justify-between">
          <span>Lit Coins</span>
          <b>{coins}</b>
        </div>
      )}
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
