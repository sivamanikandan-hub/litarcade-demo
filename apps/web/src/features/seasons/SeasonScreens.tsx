import { Link, useNavigate, useParams } from "react-router";
import type { PlayView } from "../../api/gamesApi";
import { ArrowIcon, BackIcon, ButtonLink, CheckIcon, ExitButton, GameIcon, LoadingLine, SparkIcon, SubScreen, TrophyIcon } from "../../design-system";
import { GAME_CATALOG } from "../../games/catalog";
import { PlaySourceProvider } from "../../games/shared/playSource";
import { formatPlayerDate } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { contestPath, SEASON_PATH, seasonsApi, type Season } from "./seasonsApi";

/** Days and hours left, for "Ends in 4d 6h". The season ends at the end of its last IST day. */
export function timeLeft(endsOn: string, now = Date.now()): string {
  const ms = Date.parse(`${endsOn}T23:59:59+05:30`) - now;
  if (ms <= 0) return "Ended";
  const hours = Math.floor(ms / 3_600_000);
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/** The live season on Home (prototype SG2). Hidden when there's none. */
export function SeasonBanner() {
  const season = useLoad(seasonsApi.current);
  if (season.state.status !== "ready" || season.state.data.season === null) return null;
  const s = season.state.data.season;
  return (
    <Link to={SEASON_PATH} className="flex items-center gap-3 rounded-card bg-event-navy px-3.5 py-3 text-card no-underline shadow-card">
      <span className="flex flex-1 flex-col">
        <span className="text-mini font-bold tracking-widest text-gold-light">LIMITED TIME</span>
        <b className="text-title">{s.name}</b>
        <span className="text-xs">
          {s.games.length} games · {s.contests.length} {s.contests.length === 1 ? "contest" : "contests"} · Ends in {timeLeft(s.endsOn)}
        </span>
      </span>
      <ArrowIcon />
    </Link>
  );
}

/** The season page (prototype SG3): its themed games and contests. */
export function SeasonScreen() {
  const season = useLoad(seasonsApi.current);
  if (season.state.status === "ready" && season.state.data.season !== null) return <SeasonPage s={season.state.data.season} />;
  return (
    <SubScreen title="Season">
      {season.state.status !== "ready" ? <LoadingLine failed={season.state.status === "failed"} what="the season" /> : <p className="m-0">No season is on right now.</p>}
    </SubScreen>
  );
}

/** Where the snowflakes sit on the season header: purely decoration. */
const SNOWFLAKES = ["top-2.5 left-7/10 rotate-10 text-card/90", "top-13 left-6/7 text-card/80", "top-16 left-3/5 rotate-20 text-card/70", "top-1 left-9/10 text-card/60", "top-2 left-1/2 rotate-30 text-card/60"];
/** Season games take turns between these colours, as in the design. */
const SEASON_GAME_COLOURS = ["bg-sky", "bg-game-acrossdown"];

function SeasonPage({ s }: { s: Season }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pb-(--safe-bottom)">
      <header className="relative flex flex-none flex-col gap-2.5 overflow-hidden bg-season-sky px-4 pt-4 pb-4.5 text-navy-deep">
        {SNOWFLAKES.map((place) => (
          <span key={place} aria-hidden="true" className={`absolute flex ${place}`}>
            <SparkIcon />
          </span>
        ))}
        <div className="top relative p-0">
          <button type="button" aria-label="Go back" onClick={() => void navigate(-1)} className="ib">
            <BackIcon />
          </button>
          <span className="flex-1" />
          <ExitButton />
        </div>
        <span className="relative text-mini font-extrabold tracking-t08em text-kyn-red">
          {formatPlayerDate(s.startsOn).toUpperCase()} – {formatPlayerDate(s.endsOn).toUpperCase()}
        </span>
        <h1 className="relative m-0 text-3xl leading-x1-05 font-extrabold">{s.name}</h1>
      </header>
      <main className="bd gap-2.5 pt-3.5">
        <div className="flex gap-1.5">
          {[`Ends in ${timeLeft(s.endsOn)}`, `${s.games.length} games`, `${s.contests.length} contest${s.contests.length === 1 ? "" : "s"}`].map((fact) => (
            <span key={fact} className="rounded-full bg-card px-2.5 py-1 text-size-11-5 font-bold whitespace-nowrap text-ink">
              {fact}
            </span>
          ))}
        </div>
        <h2 className="h2 m-0 mt-1">Season games</h2>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {s.games.map((g, i) => {
            const played = s.playedToday.includes(g.id);
            return (
              <li key={g.id} className={`flex items-center gap-3 rounded-r18 py-2.5 pr-2.5 pl-3 ${SEASON_GAME_COLOURS[i % SEASON_GAME_COLOURS.length]}`}>
                <span className="grid size-10 flex-none place-items-center rounded-xl bg-card">
                  <GameIcon gameId={g.ruleGameId} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-lead">{g.name}</b>
                  <span className="text-size-11-5 text-tile-ink">
                    {g.line}
                    {played && " · played today"}
                  </span>
                </span>
                {played ? (
                  <span aria-label="Played today" className="grid size-7 place-items-center rounded-full bg-ink text-card">
                    <CheckIcon size={14} />
                  </span>
                ) : (
                  <Link to={`${SEASON_PATH}/play/${encodeURIComponent(g.id)}`} className="flex h-9 items-center gap-1.5 rounded-xl bg-ink px-3.5 text-chip font-extrabold text-card no-underline">
                    Play <ArrowIcon size={14} />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <h2 className="h2 m-0 mt-1.5">Contest</h2>
        {s.contests.map((c) => (
          <Link key={c.id} to={contestPath(c.id)} className="card flex-row items-center gap-3 bg-cream text-ink no-underline">
            <span className="grid size-11 flex-none place-items-center rounded-r13 bg-amber">
              <TrophyIcon />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block">{c.title}</b>
              <span className="s">
                Closes {formatPlayerDate(c.closesOn)} · {c.winnersCount} winners
              </span>
            </span>
            <ArrowIcon />
          </Link>
        ))}
      </main>
    </div>
  );
}

/** A season game (prototype SG4): the same game screen with the season's name and its own puzzle. */
export function SeasonGameScreen() {
  const { seasonGameId = "" } = useParams();
  const season = useLoad(seasonsApi.current);
  if (season.state.status !== "ready" || season.state.data.season === null) return <SubScreen title="Season">{season.state.status === "loading" ? <LoadingLine failed={false} what="" /> : <p>No season is on right now.</p>}</SubScreen>;
  const s = season.state.data.season;
  const game = s.games.find((g) => g.id === seasonGameId);
  const Screen = GAME_CATALOG.find((g) => g.id === game?.ruleGameId)?.Screen;
  if (game === undefined || Screen === undefined) return <SubScreen title={s.name}>This season game isn't on.</SubScreen>;
  return (
    <PlaySourceProvider kind="season" title={game.name} basePath={seasonsApi.gameBase(s.id, game.id)} renderResult={(play) => <SeasonGameDone play={play} name={game.name} />}>
      <Screen />
    </PlaySourceProvider>
  );
}

function SeasonGameDone({ play, name }: { play: PlayView<unknown>; name: string }) {
  return (
    <section className="flex flex-col gap-2.5 motion-safe:animate-rise">
      <p className="m-0 rounded-card bg-mint-pale px-3.5 py-3 text-center font-bold text-green-deep">
        {name} {play.result?.solved === true ? "solved" : "played"} today. Season games count on the season board.
      </p>
      <ButtonLink to={SEASON_PATH}>Back to the season</ButtonLink>
    </section>
  );
}
