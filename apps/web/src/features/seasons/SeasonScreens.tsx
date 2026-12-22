import { Link, useParams } from "react-router";
import type { PlayView } from "../../api/gamesApi";
import { ArrowIcon, ButtonLink, CheckIcon, LoadingLine, SubScreen, Sunburst } from "../../design-system";
import { GAME_CATALOG } from "../../games/catalog";
import { gameInfo } from "../../games/gameInfo";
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
  return (
    <SubScreen title="Season">
      {season.state.status !== "ready" ? (
        <LoadingLine failed={season.state.status === "failed"} what="the season" />
      ) : season.state.data.season === null ? (
        <p className="m-0">No season is on right now.</p>
      ) : (
        <SeasonBody s={season.state.data.season} />
      )}
    </SubScreen>
  );
}

function SeasonBody({ s }: { s: Season }) {
  return (
    <>
      <Sunburst>
        <div className="flex flex-col items-center gap-1 p-4 text-center">
          <span className="text-mini font-bold tracking-widest">
            {formatPlayerDate(s.startsOn).toUpperCase()} – {formatPlayerDate(s.endsOn).toUpperCase()}
          </span>
          <b className="text-big">{s.name}</b>
          <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-card">Ends in {timeLeft(s.endsOn)}</span>
        </div>
      </Sunburst>
      <h2 className="m-0 text-title font-extrabold">Season games</h2>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {s.games.map((g) => {
          const played = s.playedToday.includes(g.id);
          return (
            <li key={g.id} className="flex items-center gap-2.5 rounded-card bg-card px-3 py-2.5 shadow-card">
              <span className={`grid size-10 place-items-center rounded-tab font-extrabold ring-2 ring-ink ${gameInfo(g.ruleGameId)?.colourClass ?? ""}`}>{g.name[0]}</span>
              <span className="flex flex-1 flex-col">
                <b>{g.name}</b>
                <span className="text-xs text-muted">
                  {g.line}
                  {played && " · played today"}
                </span>
              </span>
              {played ? (
                <span className="text-green-deep">
                  <CheckIcon size={18} />
                </span>
              ) : (
                <Link to={`${SEASON_PATH}/play/${encodeURIComponent(g.id)}`} className="rounded-full bg-amber px-4 py-1.5 text-sm font-bold text-ink no-underline ring-2 ring-ink">
                  Play
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <h2 className="m-0 text-title font-extrabold">Contest</h2>
      {s.contests.map((c) => (
        <Link key={c.id} to={contestPath(c.id)} className="flex items-center gap-2.5 rounded-card bg-cream px-3 py-3 text-ink no-underline shadow-card">
          <span className="flex flex-1 flex-col">
            <b>{c.title}</b>
            <span className="text-xs">
              Closes {formatPlayerDate(c.closesOn)} · {c.winnersCount} winners
            </span>
          </span>
          <ArrowIcon />
        </Link>
      ))}
    </>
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
