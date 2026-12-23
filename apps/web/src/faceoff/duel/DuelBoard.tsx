import { useState } from "react";
import { TugBar } from "../../design-system";
import { gameInfo } from "../../games/gameInfo";
import { ArenaAvatar } from "../arena/ArenaAvatar";
import { BotChip } from "../BotChip";
import type { LiveLane, Match } from "../faceOffApi";
import { InfoSheet } from "../match/InfoSheet";
import { clockText } from "../match/useNow";
import { duelScore, ScoreBoxes } from "./DuelScore";

/** Progress gaps smaller than this read as "level". */
const LEVEL_GAP = 0.05;

/**
 * The live duel board (design D7): Help and Rules, the round clock, both players with the round
 * score, and a tug of war showing who is further along. Display only, like the room lane.
 */
export function DuelBoard({ match, lane, msLeft }: { match: Match; lane: LiveLane; msLeft: number }) {
  const [sheet, setSheet] = useState<"help" | "rules" | null>(null);
  const me = match.players.find((p) => p.isMe);
  const them = match.players.find((p) => !p.isMe);
  const myLane = lane.find((p) => p.isMe);
  const theirLane = lane.find((p) => !p.isMe);
  const mineProgress = myLane?.finished === true ? 1 : (myLane?.progress ?? 0);
  const theirProgress = theirLane?.finished === true ? 1 : (theirLane?.progress ?? 0);
  const total = mineProgress + theirProgress;
  const share = total === 0 ? 0.5 : mineProgress / total;
  const { mine, theirs } = duelScore(match);
  const gap = mineProgress - theirProgress;
  const status = Math.abs(gap) < LEVEL_GAP ? "Level" : gap > 0 ? "You're ahead" : `${them?.name ?? ""} is ahead`;
  const pill = "flex h-7 items-center rounded-r10 border-2 border-ink bg-card px-2.5 text-xs font-extrabold shadow-drop-3";
  const done = (p: typeof myLane) => (p?.finished === true ? "Done" : `${Math.round((p?.progress ?? 0) * 100)}%`);
  return (
    <section aria-label="Round" className="mx-3 flex flex-none flex-col gap-2">
      <div className="flex items-center justify-between">
        <button type="button" className={pill} onClick={() => setSheet("help")}>
          Help
        </button>
        <span className="flex flex-col items-center rounded-r14 border-3 border-ink bg-card px-4 pt-0.75 pb-1 text-ink shadow-drop-3">
          <span className="text-size-9-5 font-extrabold tracking-t08em text-gold-deep">
            ROUND {match.currentRound} OF {match.roundCount} · {(gameInfo(match.gameId)?.name ?? "").toUpperCase()}
          </span>
          <b role="timer" aria-label="Time left in this round" className="text-heading leading-x1-05 tabular-nums">
            {clockText(msLeft)}
          </b>
        </span>
        <button type="button" className={pill} onClick={() => setSheet("rules")}>
          Rules
        </button>
      </div>
      <div className="ac flex items-center gap-2 px-2 py-1.5">
        <ArenaAvatar avatarId={me?.avatarId ?? "f2"} size="small" ring="shadow-podium-amber" />
        <span className="flex min-w-0 flex-1 flex-col leading-x1-15">
          <b className="text-sm">You</b>
          <span className="text-mini text-muted">{done(myLane)}</span>
        </span>
        <ScoreBoxes mine={mine} theirs={theirs} />
        <span className="flex min-w-0 flex-1 flex-col items-end leading-x1-15">
          <b className="flex items-center gap-1 text-sm">
            {them?.name} {them?.isBot === true && <BotChip />}
          </b>
          <span className="text-mini text-muted">{done(theirLane)}</span>
        </span>
        <ArenaAvatar avatarId={them?.avatarId ?? "m4"} size="small" ring="shadow-podium-pink" />
      </div>
      <TugBar mine={share} label="Who is further along" />
      <div className="self-center rounded-full border-2 border-ink bg-card px-3 py-0.75 text-xs font-extrabold">{status}</div>
      <InfoSheet open={sheet} gameId={match.gameId} onClose={() => setSheet(null)} />
    </section>
  );
}
