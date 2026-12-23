import { useCountdownSounds } from "../../lib/feedback/useCountdownSounds";
import { gameInfo } from "../../games/gameInfo";
import { ArenaAvatar } from "../arena/ArenaAvatar";
import { ArenaTag } from "../arena/ArenaPage";
import { BotChip } from "../BotChip";
import type { Match } from "../faceOffApi";
import { clockText } from "../match/useNow";
import { duelScore, ScoreBoxes } from "./DuelScore";

const opponentOf = (match: Match) => match.players.find((p) => !p.isMe);
const gameTag = (match: Match) => (gameInfo(match.gameId)?.name ?? "").toUpperCase();

/** Waiting for a friend to accept (design D3), or for quick match to find someone (D4). */
export function DuelWaiting({ match, msLeft, onCancel }: { match: Match; msLeft: number; onCancel: () => void }) {
  const them = opponentOf(match);
  const name = match.waitingFor ?? them?.name ?? "your friend";
  return (
    <main className="bd items-center gap-4 text-center">
      <div className="mt-6 grid h-40 w-40 place-items-center rounded-full bg-card/40">
        {them !== undefined ? <ArenaAvatar avatarId={them.avatarId} size="huge" ring="shadow-podium-pink-big" /> : <span className="ah text-size-44">VS</span>}
      </div>
      <h2 className="ah m-0 text-size-28">{match.quickMatch ? "Finding an opponent" : `Waiting for ${name}`}</h2>
      <p className="ac m-0 px-4 py-2.5 text-sm">
        {match.quickMatch
          ? `Quick match for ${gameInfo(match.gameId)?.name ?? ""}, best of ${match.roundCount}. Usually under 30 seconds.`
          : `Challenge sent for ${gameInfo(match.gameId)?.name ?? ""}, best of ${match.roundCount}. It expires if not accepted.`}
      </p>
      {!match.quickMatch && <ArenaTag>EXPIRES IN {clockText(msLeft)}</ArenaTag>}
      <button type="button" className="ab mt-auto w-full bg-card text-ink" onClick={onCancel}>
        {match.quickMatch ? "Cancel" : "Cancel challenge"}
      </button>
    </main>
  );
}

/** VS intro and the 3-2-1 before each duel round (design D6). */
export function DuelCountdown({ match, msLeft }: { match: Match; msLeft: number }) {
  useCountdownSounds(msLeft);
  const them = opponentOf(match);
  const { mine, theirs } = duelScore(match);
  const record = match.record ?? [0, 0];
  return (
    <main className="bd items-center justify-between gap-4 pt-10 text-center">
      <ArenaTag>
        {gameTag(match)} · {match.currentRound === 1 ? `BEST OF ${match.roundCount}` : `ROUND ${match.currentRound}`}
      </ArenaTag>
      <div className="relative flex w-full items-end justify-between">
        <span className="duelL anim-once flex flex-col items-center">
          <span className="ab h-9 rounded-xl bg-amber px-3 text-base">You</span>
          <span className="mt-0.5 text-mini font-bold">{match.currentRound === 1 ? `${record[0]} wins` : `${mine} won`}</span>
        </span>
        <span className="duelVS anim-once relative grid h-24 w-24 place-items-center">
          <VsStar />
          <b className="ah relative text-size-34">VS</b>
        </span>
        <span className="duelR anim-once flex flex-col items-center">
          <span className="ab h-9 rounded-xl bg-game-acrossdown px-3 text-base">{them?.name ?? ""}</span>
          <span className="mt-0.5 flex items-center gap-1 text-mini font-bold">
            {match.currentRound === 1 ? `${record[1]} wins` : `${theirs} won`} {them?.isBot === true && <BotChip />}
          </span>
        </span>
      </div>
      <b aria-live="assertive" key={Math.ceil(msLeft / 1000)} className="ac pop grid h-28 w-28 place-items-center rounded-full">
        <span className="ah text-size-56">{Math.max(1, Math.ceil(msLeft / 1000))}</span>
      </b>
      <p className="ac m-0 mb-6 px-3 py-1.5 text-sm font-bold">Round {match.currentRound} starts. Your phone vibrates on Go.</p>
    </main>
  );
}

/** Between duel rounds (design D8): who won the round, the score, and the next round's clock. */
export function DuelBreak({ match, msLeft }: { match: Match; msLeft: number }) {
  const last = match.rounds.at(-1);
  const me = match.players.find((p) => p.isMe);
  const them = opponentOf(match);
  if (last === undefined || me === undefined || them === undefined) return null;
  const winner = last.places.find((p) => p.place === 1);
  const { mine, theirs } = duelScore(match);
  const deciding = match.currentRound === match.roundCount;
  const line = (isMe: boolean) => {
    const p = last.places.find((x) => x.isMe === isMe);
    if (p === undefined) return "";
    return p.solved && p.durationMs !== null ? `Solved · ${clockText(p.durationMs)}` : "Not solved";
  };
  return (
    <main className="bd items-center gap-4 pt-6">
      <ArenaTag>
        ROUND {last.round} OF {match.roundCount}
      </ArenaTag>
      <h2 className="ah m-0 text-center text-size-28">{winner?.isMe === true ? `You won round ${last.round}` : `${them.name} won round ${last.round}`}</h2>
      <div className="flex items-center gap-2">
        <ArenaAvatar avatarId={me.avatarId} size="large" ring="shadow-podium-amber" />
        <ScoreBoxes mine={mine} theirs={theirs} big />
        <ArenaAvatar avatarId={them.avatarId} size="large" ring="shadow-podium-pink" />
      </div>
      <div className="ac flex w-full flex-col gap-1.5 px-4 py-3 text-sm">
        <div className="flex justify-between">
          <span>You</span>
          <b>{line(true)}</b>
        </div>
        <div className="flex justify-between">
          <span className="flex items-center gap-1">
            {them.name} {them.isBot && <BotChip />}
          </span>
          <b>{line(false)}</b>
        </div>
      </div>
      <div className="ac flex w-full flex-col items-center px-4 py-3">
        <span className="text-sm font-bold text-muted">{match.status === "finished" ? "Results in" : deciding ? "Deciding round in" : "Next round in"}</span>
        <b className="ah text-size-44 tabular-nums">{clockText(msLeft)}</b>
      </div>
    </main>
  );
}

/** The amber starburst behind "VS". */
function VsStar() {
  const points = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * Math.PI) / 12 - Math.PI / 2;
    const r = i % 2 === 0 ? 48 : 35;
    return `${(50 + r * Math.cos(angle)).toFixed(1)},${(50 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg aria-hidden="true" className="absolute inset-0 overflow-visible" viewBox="0 0 100 100">
      <polygon points={points} className="fill-amber stroke-ink" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
