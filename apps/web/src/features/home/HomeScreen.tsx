import { SeasonBanner } from "../seasons/SeasonScreens";
import { STREAK_PATH } from "../streak/StreakScreen";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { litArcadeApi } from "../../api/litArcadeApi";
import { ArrowIcon, CheckIcon, CoinIcon, FlameIcon, GameIcon, LineIcon, TabScreen } from "../../design-system";
import { GAMES_INFO, playPath } from "../../games/gameInfo";
import { formatHeroDate, formatNumber } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { assetUrl } from "../../lib/assetUrl";
import { useSession } from "../session/SessionProvider";
import { getHome, type HomeData } from "./homeApi";
import { KynEventShelf } from "./KynEventShelf";
import { RunTrack } from "./RunTrack";

/**
 * Home tab, drawn as the design's H1 with the HK2 still shelf for KYN events (Jan still to pick
 * between K1/K2/K3): the "today's run" hero, the season banner, KYN events, and today's 8 games.
 * No tribes row in the demo (Jan, 22 Dec 2026).
 */
export function HomeScreen() {
  const { session } = useSession();
  const home = useLoad(getHome);
  const coins = useLoad(() => litArcadeApi.getCoins());
  const streakDays = session.status === "signed_in" ? session.profile.streakDays : 0;
  const myAvatar = session.status === "signed_in" ? session.profile.look.avatarId : "f2";

  return (
    <TabScreen title="Home" brand>
      {home.state.status === "loading" && <p className="t">Loading…</p>}
      {home.state.status === "failed" && <p className="t">We couldn't load Home. Pull down to try again.</p>}
      {home.state.status === "ready" && (
        <>
          <RunHero home={home.state.data} streakDays={streakDays} myAvatar={myAvatar} balance={coins.state.status === "ready" ? coins.state.data.balance : null} />
          <SeasonBanner />
          <KynEventShelf events={home.state.data.events} />
          <GameGrid played={home.state.data.playedGameIds} />
        </>
      )}
    </TabScreen>
  );
}

const Sparkle = ({ size }: { size: number }) => (
  <LineIcon size={size}>
    <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
  </LineIcon>
);

function RunHero({ home, streakDays, myAvatar, balance }: { home: HomeData; streakDays: number; myAvatar: string; balance: number | null }) {
  const played = home.playedGameIds.length;
  const next = GAMES_INFO.find((game) => !home.playedGameIds.includes(game.id));
  return (
    <section aria-label="Today's run" className="bg-home-hero relative flex flex-none flex-col gap-2 overflow-hidden rounded-3xl px-4 py-3.5 text-ink shadow-hero">
      <span aria-hidden="true" className="htw absolute top-11 right-37.5 flex text-card">
        <Sparkle size={16} />
      </span>
      <span aria-hidden="true" className="htw delay-sparkle-2 left-sparkle-2 absolute bottom-18.5 flex text-card">
        <Sparkle size={11} />
      </span>
      <span aria-hidden="true" className="htw delay-sparkle-3 absolute top-23 right-3.5 flex text-card">
        <Sparkle size={12} />
      </span>
      <div className="relative flex items-center gap-2">
        {balance !== null && (
          <Link to="/you/coins" className="hshine inline-flex rounded-full text-ink no-underline">
            <span className="inline-flex items-center gap-1.25 rounded-full bg-card px-2.5 py-1.25 text-chip font-bold shadow-chip">
              <CoinIcon />
              {formatNumber(balance)}
              <span className="sr-only"> Lit Coins</span>
            </span>
          </Link>
        )}
        <Link to={STREAK_PATH} aria-label={`${streakDays} day streak, open your streak road`} className="inline-flex items-center gap-1.25 rounded-full bg-card px-2.5 py-1.25 text-chip font-bold text-ink no-underline shadow-chip">
          <span className="hflick text-kyn-red">
            <FlameIcon />
          </span>
          {streakDays} {streakDays === 1 ? "day" : "days"}
        </Link>
        <span className="ml-auto flex flex-col items-end gap-0.25">
          <span className="text-size-10-5 font-bold tracking-t08em text-forest">{formatHeroDate(home.date)}</span>
          <span className="flex items-center gap-1">
            <span className="flex">
              {home.playingNow.map((p) => (
                <span key={p.name} className="-ml-1.25 h-4 w-4 overflow-hidden rounded-full bg-deep-violet shadow-ring-white-thin first:ml-0">
                  <img src={assetUrl(`looks/avatars/${p.avatarId}.webp`)} alt="" className="face-crop" />
                </span>
              ))}
            </span>
            <span className="text-size-10-5 font-bold text-green-deep">{home.playingNow.length} playing</span>
          </span>
        </span>
      </div>
      <div className="relative flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <b className="block text-hero leading-x1-1">{played === 8 ? "All 8 done" : `${played} down, ${8 - played} to go`}</b>
          <RotatingLine lines={home.activity} />
        </div>
        {played > 0 && home.rankToday.place > 0 && (
          <Link to="/rank" className="flex flex-none flex-col items-center rounded-2xl bg-card px-2.5 py-1.5 text-ink no-underline shadow-chip">
            <b className="text-xl leading-none">{ordinalShort(home.rankToday.place)}</b>
            {home.rankToday.change > 0 && (
              <span className="mt-0.5 flex items-center gap-0.5 text-size-10-5 font-bold text-green-deep">
                <LineIcon size={10}>
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </LineIcon>
                Up {home.rankToday.change}
              </span>
            )}
          </Link>
        )}
      </div>
      <RunTrack played={home.playedGameIds} nextId={next?.id ?? null} myAvatar={myAvatar} />
      {next === undefined ? (
        <p className="relative m-0 rounded-2xl bg-card py-3 pr-2 pl-2.5 text-sm font-semibold shadow-chip">Streak day kept. New games at midnight.</p>
      ) : (
        <Link to={playPath(next.id)} className="relative flex items-center gap-2.5 rounded-2xl bg-card py-2 pr-2 pl-2.5 text-ink no-underline shadow-chip">
          <span className="hbob flex">
            <span className={`grid h-9 w-9 flex-none place-items-center rounded-r10 text-ink ${next.colourClass}`}>
              <GameIcon gameId={next.id} size={18} />
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-mini text-soft">Up next</span>
            <b className="text-lead">{next.name}</b>
          </span>
          <span className="flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-extrabold whitespace-nowrap text-card">
            Play <ArrowIcon size={15} />
          </span>
        </Link>
      )}
    </section>
  );
}

const ordinalShort = (n: number) => {
  const tens = n % 100;
  return `${n}${tens >= 11 && tens <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
};

/** One activity line at a time, changing every 4 s (the design's .hrot: slide up and fade). */
function RotatingLine({ lines }: { lines: readonly string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % lines.length), 4000);
    return () => window.clearInterval(timer);
  }, [lines.length]);
  return (
    <span className="relative mt-1 block h-4.5 overflow-hidden text-label text-forest" aria-live="off">
      <span key={index} className="flex animate-rise items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden="true" className="h-1.75 w-1.75 flex-none rounded-full bg-game-kyndicto" />
        {lines[index]}
      </span>
    </span>
  );
}

function GameGrid({ played }: { played: readonly string[] }) {
  return (
    <section aria-labelledby="todays-games" className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between">
        <h2 id="todays-games" className="h2">
          Today's games
        </h2>
        <span className="s">New games at midnight</span>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {GAMES_INFO.map((game) => {
          const done = played.includes(game.id);
          return (
            <li key={game.id}>
              <Link to={playPath(game.id)} aria-label={`${game.name}${done ? ", played today" : ""}`} className={`gt relative min-h-14 flex-row items-center gap-2.5 p-2.5 text-ink no-underline ${game.colourClass}`}>
                <span className="grid h-8.5 w-8.5 flex-none place-items-center rounded-r10 bg-card text-ink">
                  <GameIcon gameId={game.id} />
                </span>
                <span className={`flex min-w-0 flex-1 flex-col gap-0.25 ${done ? "pr-4.5" : ""}`}>
                  <b className="text-sm leading-x1-2">{game.name}</b>
                  <span className="text-size-11-5 font-medium whitespace-nowrap text-tile-ink">{done ? "Played today" : game.tag}</span>
                </span>
                {done && (
                  <span aria-hidden="true" className="absolute top-2 right-2 grid h-5 w-5 place-items-center rounded-full bg-ink text-card">
                    <CheckIcon size={12} />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
