import { assetUrl } from "../../lib/assetUrl";
import { SeasonBanner } from "../seasons/SeasonScreens";
import { STREAK_PATH } from "../streak/StreakScreen";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { litArcadeApi } from "../../api/litArcadeApi";
import { CheckIcon, CoinIcon, FlameIcon, Pill, TabScreen } from "../../design-system";
import { GAMES_INFO, playPath } from "../../games/gameInfo";
import { formatHeroDate, formatNumber } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { useSession } from "../session/SessionProvider";
import { getHome, type HomeData } from "./homeApi";
import { KynEventShelf } from "./KynEventShelf";
import { RunTrack } from "./RunTrack";

/**
 * Home tab (prototype HK2, 22 Dec 2026): the "today's run" hero, KYN events as a still shelf
 * (option B, recommended; Jan still to pick between K1/K2/K3), and today's 8 games.
 */
export function HomeScreen() {
  const { session } = useSession();
  const home = useLoad(getHome);
  const coins = useLoad(() => litArcadeApi.getCoins());
  const streakDays = session.status === "signed_in" ? session.profile.streakDays : 0;

  return (
    <TabScreen title="Home" brand>
      {home.state.status === "loading" && <p className="text-muted">Loading…</p>}
      {home.state.status === "failed" && <p>We couldn't load Home. Pull down to try again.</p>}
      {home.state.status === "ready" && (
        <>
          <RunHero home={home.state.data} streakDays={streakDays} balance={coins.state.status === "ready" ? coins.state.data.balance : null} />
          <SeasonBanner />
          <KynEventShelf events={home.state.data.events} />
          <GameGrid played={home.state.data.playedGameIds} />
        </>
      )}
    </TabScreen>
  );
}

function RunHero({ home, streakDays, balance }: { home: HomeData; streakDays: number; balance: number | null }) {
  const played = home.playedGameIds.length;
  const next = GAMES_INFO.find((game) => !home.playedGameIds.includes(game.id));
  return (
    <section aria-label="Today's run" className="flex flex-col gap-2 rounded-hero bg-linear-160 from-mint-light to-mint px-4 py-3.5 shadow-card">
      <div className="flex items-center gap-2">
        {balance !== null && (
          <Pill>
            <CoinIcon />
            <span>
              {formatNumber(balance)}
              <span className="sr-only"> Lit Coins</span>
            </span>
          </Pill>
        )}
        <Link to={STREAK_PATH} aria-label={`${streakDays} day streak, open your streak road`} className="no-underline">
          <Pill>
            <span className="text-kyn-red">
              <FlameIcon />
            </span>
            {streakDays} {streakDays === 1 ? "day" : "days"}
          </Pill>
        </Link>
        <span className="ml-auto flex flex-col items-end">
          <span className="text-tiny font-bold tracking-widest text-forest">{formatHeroDate(home.date)}</span>
          <span className="flex items-center gap-1">
            <span className="flex">
              {home.playingNow.map((p) => (
                <img key={p.name} src={assetUrl(`looks/avatars/${p.avatarId}.webp`)} alt="" className="-ml-1.5 size-4 rounded-full object-cover ring-2 ring-card first:ml-0" />
              ))}
            </span>
            <span className="text-tiny font-bold text-green-deep">{home.playingNow.length} playing</span>
          </span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <b className="block text-hero leading-tight">{played === 8 ? "All 8 done" : `${played} down, ${8 - played} to go`}</b>
          <RotatingLine lines={home.activity} />
        </div>
        {played > 0 && home.rankToday.place > 0 && (
          <Link to="/rank" className="flex flex-col items-center rounded-tab bg-card px-2.5 py-1.5 text-ink no-underline shadow-icon-button">
            <b className="text-xl leading-none">{ordinalShort(home.rankToday.place)}</b>
            <span className="text-tiny font-bold text-green-deep">{home.rankToday.scope}</span>
          </Link>
        )}
      </div>
      <RunTrack played={home.playedGameIds} nextId={next?.id ?? null} />
      {next === undefined ? (
        <p className="m-0 rounded-tab bg-card px-3 py-3 text-sm font-semibold">Streak day kept. New games at midnight.</p>
      ) : (
        <div className="flex items-center gap-3 rounded-tab bg-card px-3 py-2.5 shadow-icon-button">
          <span aria-hidden="true" className={`grid size-10 place-items-center rounded-tab text-lg font-extrabold ${next.colourClass}`}>
            {next.name[0]}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs text-muted">Up next</span>
            <b className="truncate">{next.name}</b>
          </span>
          <Link to={playPath(next.id)} className="flex min-h-11 items-center gap-1.5 rounded-button bg-ink px-4 font-bold text-card no-underline">
            Play <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </section>
  );
}

const ordinalShort = (n: number) => {
  const tens = n % 100;
  return `${n}${tens >= 11 && tens <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
};

/** One activity line at a time, changing every 4 s (motion level 1: a quiet fade). */
function RotatingLine({ lines }: { lines: readonly string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % lines.length), 4000);
    return () => window.clearInterval(timer);
  }, [lines.length]);
  return (
    <span key={index} className="mt-1 flex animate-fade-in items-center gap-1.5 truncate text-label text-forest" aria-live="off">
      <span aria-hidden="true" className="size-1.5 flex-none rounded-full bg-green-deep" />
      {lines[index]}
    </span>
  );
}

function GameGrid({ played }: { played: readonly string[] }) {
  return (
    <section aria-labelledby="todays-games" className="flex flex-col gap-2">
      <div className="mt-1 flex items-baseline justify-between">
        <h2 id="todays-games" className="m-0 text-title font-extrabold">
          Today's games
        </h2>
        <span className="text-xs text-muted">New games at midnight</span>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
        {GAMES_INFO.map((game) => {
          const done = played.includes(game.id);
          return (
            <li key={game.id}>
              <Link to={playPath(game.id)} aria-label={`${game.name}${done ? ", played today" : ""}`} className={`relative flex min-h-16 items-center gap-2.5 rounded-card px-3 py-3 text-ink no-underline shadow-card ${game.colourClass}`}>
                <span aria-hidden="true" className="grid size-9 flex-none place-items-center rounded-tab bg-card text-base font-extrabold">
                  {game.name[0]}
                </span>
                <span className="flex min-w-0 flex-col">
                  <b className="truncate text-lead">{game.name}</b>
                  <span className="truncate text-xs">{done ? "Played today" : game.tag}</span>
                </span>
                {done && (
                  <span aria-hidden="true" className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-ink text-card">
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
