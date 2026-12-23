import { assetUrl } from "../../lib/assetUrl";
import { Link } from "react-router";
import { CrownIcon, IconButton, InitialsAvatar, LeaveButton, LineIcon, PlayerAvatar, ShareIcon, TrophyIcon } from "../../design-system";
import { Confetti } from "../../games/shared/result/Confetti";
import type { LeaveProps } from "./LiveRound";
import { ArenaMatchPage } from "../arena/ArenaPage";
import { DuelResult } from "../duel/DuelResult";
import { gameInfo } from "../../games/gameInfo";
import { shareText } from "../../games/shared/share";
import { ordinal } from "../../lib/dates";
import { BotChip } from "../BotChip";
import type { Match } from "../faceOffApi";

const STANDINGS_COLUMNS = ["", "grid-cols-standings-1", "grid-cols-standings-2", "grid-cols-standings-3", "grid-cols-standings-4", "grid-cols-standings-5"] as const;
/** Place badge colours: gold, silver, bronze, then plain. */
const PLACE_BADGES = ["bg-amber", "bg-steel-light", "bg-clay"] as const;

/**
 * The end of a match: the final podium and every round's places for rooms (design V7), won or
 * lost for duels (D9, D10). Places only, never Lit Coins (Jan, 10 Dec 2026).
 */
export function MatchResult({ match, leave }: { match: Match; leave: LeaveProps }) {
  const meRow = match.standings.find((s) => match.players.some((p) => p.isMe && p.name === s.name));
  const game = gameInfo(match.gameId)?.name ?? "";
  if (match.kind === "duel") {
    return (
      <ArenaMatchPage leave={leave}>
        <DuelResult match={match} game={game} />
      </ArenaMatchPage>
    );
  }
  const top = match.standings.slice(0, 3);
  const player = (name: string) => match.players.find((p) => p.name === name);
  const placeIn = (round: Match["rounds"][number], name: string) => round.places.find((p) => p.name === name)?.place ?? 0;
  const title = meRow === undefined ? "Final podium" : `You finished ${ordinal(meRow.place)}`;
  const share = () => void shareText(`I finished ${meRow === undefined ? "" : ordinal(meRow.place)} in a ${game} Face-Off on Lit Arcade.`);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <header className="top">
        <IconButton label="Share result" onClick={share}>
          <ShareIcon />
        </IconButton>
        <h1 className="h2 flex-1 text-center">{title}</h1>
        <LeaveButton {...leave} />
      </header>
      <main className="bd gap-2.5">
        <section aria-label="Final podium" className="relative flex-none overflow-hidden rounded-r26 bg-burst-amber px-3 pt-3 shadow-hero-strong">
          <Confetti />
          <div className="relative z-2 flex items-center justify-between">
            <span className="rounded-full bg-ink px-3 py-1.25 text-xs font-extrabold tracking-t06em text-card">FINAL PODIUM</span>
            <b className="text-label">
              {game} · {match.roundCount} {match.roundCount === 1 ? "round" : "rounds"}
            </b>
          </div>
          <ol className="relative m-0 mt-1 grid list-none grid-cols-podium items-end gap-1 p-0">
            {[top[1], top[0], top[2]].map((row, column) =>
              row === undefined ? (
                <li key={`empty-${column}`} />
              ) : (
                <li key={row.name} className={`rpop anim-once flex min-w-0 flex-col items-center ${row.place === 1 ? "anim-delay-0" : "anim-delay-250"}`}>
                  <span className={`relative z-2 -mb-1.25 ${row.place === 1 ? "mt-7" : ""}`}>
                    {row.place === 1 && (
                      <span className="rcrown anim-once absolute -top-6.5 left-1/2 z-3 text-card drop-shadow-figure">
                        <CrownIcon size={28} />
                      </span>
                    )}
                    <Figure poseId={player(row.name)?.poseId ?? null} avatarId={player(row.name)?.avatarId ?? "f1"} tall={row.place === 1} />
                  </span>
                  <span
                    className={`rstep anim-once box-border flex w-11/12 flex-col items-center gap-0.25 rounded-t-xl border-2 border-b-0 border-ink pt-1.75 leading-x1-1 ${row.place === 1 ? "h-18.5 bg-card" : "h-15.5 bg-card/82"}`}
                  >
                    <b className={row.place === 1 ? "text-title" : "text-sm"}>{ordinal(row.place)}</b>
                    <b className="flex max-w-full items-center gap-1 truncate text-mini">
                      {row.name === meRow?.name ? "You" : row.name}
                      {player(row.name)?.isBot === true && <BotChip />}
                    </b>
                  </span>
                </li>
              ),
            )}
          </ol>
          <div className="relative -mx-3 flex justify-center border-t-2 border-ink bg-cream py-2">
            <span className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-extrabold tracking-t06em text-card">
              <TrophyIcon /> WINNER
            </span>
          </div>
        </section>
        <div className="card gap-1 px-1.5 py-2.5">
          <div aria-hidden="true" className={`grid items-center gap-1 px-2.5 text-size-10-5 font-extrabold tracking-t06em text-soft ${STANDINGS_COLUMNS[match.rounds.length] ?? ""}`}>
            <span>#</span>
            <span>PLAYER</span>
            {match.rounds.map((r) => (
              <span key={r.round} className="text-center">
                R{r.round}
              </span>
            ))}
            <span className="text-right">PLACE</span>
          </div>
          <ol aria-label="Final places" className="m-0 flex list-none flex-col gap-1 p-0">
            {match.standings.map((row, i) => {
              const isMe = row.name === meRow?.name;
              const who = player(row.name);
              return (
                <li key={row.name} className={`grid items-center gap-1 rounded-r14 px-2.5 py-1.5 ${STANDINGS_COLUMNS[match.rounds.length] ?? ""} ${row.place === 1 ? "bg-cream" : isMe ? "bg-mint-wash" : "bg-card"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold ${PLACE_BADGES[i] ?? "bg-sage"}`}>{row.place}</span>
                  <span className="flex min-w-0 items-center gap-1.75">
                    <InitialsAvatar name={row.name} size="small" />
                    <b className="truncate text-size-13-5">{isMe ? "You" : row.name}</b>
                    {who?.isBot === true && <BotChip />}
                  </span>
                  {match.rounds.map((r) => (
                    <span key={r.round} className={`grid h-6 place-items-center rounded-lg text-xs font-extrabold ${placeIn(r, row.name) === 1 ? "bg-amber" : "bg-sage"}`}>
                      {placeIn(r, row.name)}
                    </span>
                  ))}
                  <b className="text-right text-sm">{ordinal(row.place)}</b>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <Link to="/face-off/host" className="btn">
            <LineIcon size={18}>
              <path d="M3 12a9 9 0 0 1 15.5-6.2M21 12a9 9 0 0 1-15.5 6.2M18 3v4h-4M6 21v-4h4" />
            </LineIcon>
            Rematch
          </Link>
          <div className="flex gap-2">
            <button type="button" className="btn o flex-none px-5 shadow-icon-button" onClick={share}>
              <ShareIcon /> Share
            </button>
            <Link to="/face-off" className="btn o flex-1 shadow-icon-button">
              Back to Face-Off
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

/** A player's full-body pose on the podium, or their round avatar when they have no pose yet. */
function Figure({ poseId, avatarId, tall }: { poseId: string | null; avatarId: string; tall: boolean }) {
  if (poseId === null) return <PlayerAvatar avatarId={avatarId} backgroundId="meadow" size={tall ? "medium" : "small"} label="" />;
  return <img src={assetUrl(`looks/poses/${poseId}.webp`)} alt="" className={`object-contain ${tall ? "h-32" : "h-24"}`} />;
}
