import { Link } from "react-router";
import { CrownIcon, FlameIcon, PlayerAvatar, ShareIcon } from "../../design-system";
import { Confetti } from "../../games/shared/result/Confetti";
import { shareText } from "../../games/shared/share";
import { assetUrl } from "../../lib/assetUrl";
import { ArenaTag } from "../arena/ArenaPage";
import { BotChip } from "../BotChip";
import type { Match } from "../faceOffApi";
import { duelScore } from "./DuelScore";

/** Duel won (design D9) or lost (D10): both players on a two-step podium, round by round, rematch. */
export function DuelResult({ match, game }: { match: Match; game: string }) {
  const me = match.players.find((p) => p.isMe);
  const them = match.players.find((p) => !p.isMe);
  const { mine, theirs } = duelScore(match);
  const won = mine > theirs;
  const record = match.record ?? [0, 0];
  const winnerFirst = won ? [me, them] : [them, me];
  return (
    <main className="bd relative items-center gap-3 pt-1.5 text-center">
      {won && <Confetti />}
      <b className="ah text-size-32">{won ? "You won the duel" : `${them?.name ?? ""} won the duel`}</b>
      <ArenaTag>
        {mine} – {theirs} · {game.toUpperCase()}
      </ArenaTag>
      <div className={`mt-5.5 flex items-end gap-2.5 ${won ? "" : "flex-row-reverse"}`}>
        {winnerFirst.map((p, i) =>
          p === undefined ? null : (
            <div key={p.name} className="flex flex-col items-center">
              <span className={`relative ${i === 0 ? "rpop anim-once" : ""}`}>
                {i === 0 && (
                  <span className="absolute -top-5.5 left-1/2 z-3 -translate-x-1/2 -rotate-8 text-amber drop-shadow-figure">
                    <CrownIcon size={34} />
                  </span>
                )}
                <Figure poseId={p.poseId} avatarId={p.avatarId} winner={i === 0} />
              </span>
              <span className={`grid w-24 place-items-center rounded-t-r10 border-3 border-ink text-xl font-extrabold italic ${i === 0 ? `h-11.5 ${won ? "bg-amber" : "bg-game-acrossdown"}` : "h-6.5 bg-card"}`}>
                {i === 0 ? "1st" : "2nd"}
              </span>
              <span className="mt-1 flex items-center gap-1 text-mini font-bold">
                {p.isMe ? "You" : p.name} {p.isBot && <BotChip />}
              </span>
            </div>
          ),
        )}
      </div>
      <ul aria-label="Rounds" className="ac m-0 flex w-full list-none flex-col gap-1.5 px-3.5 py-2.5 text-left">
        {match.rounds.map((r) => (
          <li key={r.round} className="flex justify-between text-sm">
            <span>Round {r.round}</span>
            <b>{r.places.find((p) => p.place === 1)?.isMe === true ? "You" : (them?.name ?? "")}</b>
          </li>
        ))}
      </ul>
      {!won && them !== undefined && (
        <p className="ac m-0 flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm">
          <span className="text-kyn-red">
            <FlameIcon size={15} />
          </span>
          Record against {them.name}: {record[0]} wins, {record[1]} losses
        </p>
      )}
      <div className="mt-auto flex w-full gap-2.5">
        {won && (
          <button type="button" className="ab flex-1 bg-card text-ink" onClick={() => void shareText(`I won a ${game} duel on Lit Arcade.`)}>
            <ShareIcon /> Share
          </button>
        )}
        <Link to="/duel" className="ab flex-1 bg-amber text-ink">
          Rematch
        </Link>
      </div>
      <Link to="/face-off" className="font-extrabold text-ink underline">
        Back to Face-Off
      </Link>
    </main>
  );
}

/** A full-body pose, or the round avatar for players who have no pose art yet. */
function Figure({ poseId, avatarId, winner }: { poseId: string | null; avatarId: string; winner: boolean }) {
  if (poseId === null) {
    return (
      <span className={`mb-2 block ${winner ? "" : "figure-dim"}`}>
        <PlayerAvatar avatarId={avatarId} backgroundId="meadow" size={winner ? "large" : "medium"} label="" />
      </span>
    );
  }
  return <img src={assetUrl(`looks/poses/${poseId}.webp`)} alt="" className={`block w-auto ${winner ? "h-55 drop-shadow-figure" : "h-41.25 figure-dim"}`} />;
}
