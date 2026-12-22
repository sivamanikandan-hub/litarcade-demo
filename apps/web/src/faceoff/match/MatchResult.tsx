import { assetUrl } from "../../lib/assetUrl";
import { ButtonLink, CrownIcon, PlayerAvatar, ShareIcon, Sunburst } from "../../design-system";
import { gameInfo } from "../../games/gameInfo";
import { shareText } from "../../games/shared/share";
import { ordinal } from "../../lib/dates";
import { BotChip } from "../BotChip";
import type { Match } from "../faceOffApi";

/**
 * The end of a match: final podium for rooms (prototype M5, V7), won or lost for duels (D9, D10).
 * Places only, never Lit Coins (Jan, 10 Dec 2026).
 */
export function MatchResult({ match }: { match: Match }) {
  const meRow = match.standings.find((s) => match.players.some((p) => p.isMe && p.name === s.name));
  const roundsWon = match.rounds.filter((r) => r.places.some((p) => p.isMe && p.place === 1)).map((r) => r.round);
  const game = gameInfo(match.gameId)?.name ?? "";
  if (match.kind === "duel") return <DuelResult match={match} won={meRow?.place === 1} game={game} />;
  const top = match.standings.slice(0, 3);
  const player = (name: string) => match.players.find((p) => p.name === name);
  return (
    <>
      <Sunburst>
        <div className="flex flex-col items-center px-3 pt-3">
          <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">FINAL PODIUM</span>
          <ol aria-label="Final podium" className="m-0 flex w-full list-none items-end justify-center gap-1.5 p-0 pt-3">
            {[top[1], top[0], top[2]].map(
              (row) =>
                row !== undefined && (
                  <li key={row.name} className="flex w-1/3 flex-col items-center">
                    {row.place === 1 && <CrownIcon />}
                    <Figure poseId={player(row.name)?.poseId ?? null} avatarId={player(row.name)?.avatarId ?? "f1"} tall={row.place === 1} />
                    <span className={`flex w-full flex-col items-center justify-center rounded-t-tab bg-card font-extrabold ${row.place === 1 ? "h-20 text-heading" : "h-14 text-title"}`}>
                      {row.place}
                      <span className="truncate text-mini font-bold">{row.name === meRow?.name ? "You" : row.name}</span>
                      {player(row.name)?.isBot === true && <BotChip />}
                    </span>
                  </li>
                ),
            )}
          </ol>
        </div>
      </Sunburst>
      <div className="flex justify-between rounded-card bg-cream px-3.5 py-2.5 text-sm">
        <span>You finished {meRow === undefined ? "" : ordinal(meRow.place)}</span>
        <b>{roundsWon.length === 0 ? "" : `Won round ${roundsWon.join(", ")}`}</b>
      </div>
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <ButtonLink to="/face-off/host">Host again</ButtonLink>
        <button
          type="button"
          onClick={() => void shareText(`I finished ${meRow === undefined ? "" : ordinal(meRow.place)} in a ${game} Face-Off on Lit Arcade.`)}
          className="flex min-h-13 items-center justify-center gap-2 rounded-button bg-card font-bold shadow-card"
        >
          <ShareIcon /> Share result
        </button>
      </div>
    </>
  );
}

function DuelResult({ match, won, game }: { match: Match; won: boolean; game: string }) {
  const me = match.players.find((p) => p.isMe);
  const them = match.players.find((p) => !p.isMe);
  const myWins = match.rounds.filter((r) => r.places.some((p) => p.isMe && p.place === 1)).length;
  const theirWins = match.rounds.length - myWins;
  const record = match.record ?? [0, 0];
  return (
    <>
      <h2 className="m-0 text-center text-hero font-extrabold">{won ? "You won the duel" : `${them?.name ?? ""} won the duel`}</h2>
      <span className="self-center rounded-full bg-ink px-3 py-1 text-xs font-bold text-card">
        {myWins} – {theirWins} · {game.toUpperCase()}
      </span>
      <div className="flex items-end justify-center gap-4">
        {[me, them].map(
          (p) =>
            p !== undefined && (
              <figure key={p.name} className="m-0 flex flex-col items-center">
                <Figure poseId={p.poseId} avatarId={p.avatarId} tall={p.isMe ? won : !won} />
                {p.isBot && <BotChip />}
                <figcaption className={`rounded-tab px-4 py-1 font-extrabold ring-2 ring-ink ${(p.isMe ? won : !won) ? "bg-amber" : "bg-card"}`}>{(p.isMe ? won : !won) ? "1st" : "2nd"}</figcaption>
              </figure>
            ),
        )}
      </div>
      <ul aria-label="Rounds" className="m-0 flex list-none flex-col gap-1 rounded-card bg-card p-3 text-sm shadow-card">
        {match.rounds.map((r) => (
          <li key={r.round} className="flex justify-between">
            <span>Round {r.round}</span>
            <b>{r.places.find((p) => p.place === 1)?.isMe === true ? "You" : (them?.name ?? "")}</b>
          </li>
        ))}
      </ul>
      {!won && them !== undefined && (
        <p className="m-0 text-center text-sm">
          Record against {them.name}: {record[0]} wins, {record[1]} losses
        </p>
      )}
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <div className="flex gap-2">
          {won && (
            <button
              type="button"
              onClick={() => void shareText(`I won a ${game} duel on Lit Arcade.`)}
              className="flex min-h-13 flex-1 items-center justify-center gap-2 rounded-button bg-card font-bold ring-2 ring-ink"
            >
              <ShareIcon /> Share
            </button>
          )}
          <ButtonLink to="/duel">Rematch</ButtonLink>
        </div>
        <ButtonLink to="/face-off" variant="secondary">
          Back to Face-Off
        </ButtonLink>
      </div>
    </>
  );
}

/** A player's full-body pose on the podium, or their round avatar when they have no pose yet. */
function Figure({ poseId, avatarId, tall }: { poseId: string | null; avatarId: string; tall: boolean }) {
  if (poseId === null) return <PlayerAvatar avatarId={avatarId} backgroundId="meadow" size={tall ? "medium" : "small"} label="" />;
  return <img src={assetUrl(`looks/poses/${poseId}.webp`)} alt="" className={`object-contain ${tall ? "h-32" : "h-24"}`} />;
}
