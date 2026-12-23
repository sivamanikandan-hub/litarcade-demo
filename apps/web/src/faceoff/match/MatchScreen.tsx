import { useStaggerIn } from "../../lib/motion/useStaggerIn";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { ButtonLink, GameTopBar, LeaveButton } from "../../design-system";
import { faceOffApi, type Match } from "../faceOffApi";
import { BetweenRounds, Countdown } from "./RoundBreak";
import { Lobby } from "./Lobby";
import { ArenaMatchPage } from "../arena/ArenaPage";
import { DuelBreak, DuelCountdown, DuelWaiting } from "../duel/DuelStages";
import { LiveRound } from "./LiveRound";
import { MatchResult } from "./MatchResult";
import { useNow } from "./useNow";

/** Timings the players feel (prototype M1, M4, D8). The real gap between rounds is 15 s (Face-Off repo). */
const COUNTDOWN_MS = 3_000;
const BREAK_MS = 8_000;
/** After you finish, the round waits this long for the others before it is placed. */
const WAIT_FOR_OTHERS_MS = 3_000;
const LOBBY_REFRESH_MS = 1_000;
const CHALLENGE_EXPIRES_MS = 120_000;
const PHASE_CHECK_MS = 200;

/** What the screen shows now. Times are on the phone's clock. */
type Phase =
  | { kind: "setup" }
  | { kind: "countdown"; until: number }
  | { kind: "round"; endsAt: number }
  | { kind: "break"; until: number }
  | { kind: "result" };

/**
 * One Face-Off room or duel from lobby to podium. The server keeps the match and places every
 * round; this screen only moves between lobby, countdown, live round, break and result.
 */
export function MatchScreen() {
  const { matchId = "" } = useParams();
  const navigate = useNavigate();
  const now = useNow();
  const [match, setMatch] = useState<Match | null | "gone">(null);
  const [phase, setPhase] = useState<Phase>({ kind: "setup" });
  const [openedAt] = useState(() => Date.now());
  const finishing = useRef(false);

  const starting = useRef(false);
  const start = useCallback(async () => {
    if (starting.current) return;
    starting.current = true;
    const started = await faceOffApi.start(matchId).catch(() => null);
    starting.current = false;
    if (started === null) return;
    setMatch(started);
    setPhase({ kind: "countdown", until: Date.now() + COUNTDOWN_MS });
  }, [matchId]);

  // Lobby and challenge: refresh until the match starts. A full room, or an accepted duel, starts by itself.
  useEffect(() => {
    if (phase.kind !== "setup") return;
    let active = true;
    const refresh = () =>
      faceOffApi.match(matchId).then(
        (m) => {
          if (!active) return;
          setMatch(m);
          if (isReadyToStart(m)) void start();
        },
        () => active && setMatch("gone"),
      );
    void refresh();
    const timer = window.setInterval(() => void refresh(), LOBBY_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [matchId, phase.kind, start]);

  const finishRound = useCallback(async () => {
    if (finishing.current || match === null || match === "gone") return;
    finishing.current = true;
    const placed = await faceOffApi.finishRound(matchId, match.currentRound).catch(() => null);
    finishing.current = false;
    if (placed === null) return;
    setMatch(placed);
    setPhase({ kind: "break", until: Date.now() + BREAK_MS });
  }, [match, matchId]);

  const onPlayEnded = useCallback(() => {
    setPhase((current) => (current.kind === "round" ? { kind: "round", endsAt: Math.min(current.endsAt, Date.now() + WAIT_FOR_OTHERS_MS) } : current));
  }, []);

  // The clock moves the phases on (checked on a timer, so state changes happen in its callback).
  const latest = useRef({ match, phase, finishRound });
  useEffect(() => {
    latest.current = { match, phase, finishRound };
  });
  useEffect(() => {
    const timer = window.setInterval(() => {
      const { match: m, phase: p, finishRound: finish } = latest.current;
      if (m === null || m === "gone") return;
      const t = Date.now();
      if (p.kind === "countdown" && t >= p.until) setPhase({ kind: "round", endsAt: t + m.roundSeconds * 1000 });
      if (p.kind === "round" && t >= p.endsAt) void finish();
      if (p.kind === "break" && t >= p.until) setPhase(m.status === "finished" ? { kind: "result" } : { kind: "countdown", until: t + COUNTDOWN_MS });
    }, PHASE_CHECK_MS);
    return () => window.clearInterval(timer);
  }, []);

  useStaggerIn(`${phase.kind}-${match !== null && match !== "gone" ? match.currentRound : 0}`);

  const leave = () => {
    void faceOffApi.leave(matchId).catch(() => undefined);
    navigate("/face-off", { replace: true });
  };

  if (match === "gone") {
    return (
      <Frame title="Face-Off" onLeave={leave} question="Leave?">
        <p className="m-0">This match has ended.</p>
        <ButtonLink to="/face-off">Back to Face-Off</ButtonLink>
      </Frame>
    );
  }
  if (match === null) {
    return (
      <Frame title="Face-Off" onLeave={leave} question="Leave?">
        <p className="text-muted">Loading…</p>
      </Frame>
    );
  }

  const duel = match.kind === "duel";
  const opponent = match.players.find((p) => !p.isMe)?.name ?? "";
  const title = duel ? "1 vs 1" : phase.kind === "setup" ? "Lobby" : "Face-Off";
  const iAmHost = match.players.some((p) => p.isMe && p.isHost);
  // Prototype X4, X5, D11: say what leaving costs.
  const question =
    phase.kind === "result"
      ? "Leave?"
      : phase.kind === "setup"
        ? iAmHost && !duel
          ? "Close this room? You're the host, so leaving closes it for everyone waiting."
          : "Leave the room?"
        : duel
          ? `Leave the duel? ${opponent} wins the duel.`
          : "Leave the match? It continues without you, and you'll be placed last.";
  const message =
    phase.kind === "round" || phase.kind === "countdown" || phase.kind === "break"
      ? duel
        ? "Your opponent wins if you leave."
        : "The match carries on, and you are placed last."
      : "You'll go back to Face-Off.";
  const leaveProps = { question, message, onLeave: leave };
  if (phase.kind === "result") return <MatchResult match={match} leave={leaveProps} />;
  if (phase.kind === "round") return <LiveRound match={match} msLeft={phase.endsAt - now} onPlayEnded={onPlayEnded} leave={leaveProps} />;
  if (duel && phase.kind !== "setup") {
    return (
      <ArenaMatchPage leave={leaveProps}>
        {phase.kind === "countdown" ? <DuelCountdown match={match} msLeft={phase.until - now} /> : <DuelBreak match={match} msLeft={phase.until - now} />}
      </ArenaMatchPage>
    );
  }
  if (duel && match.status === "waiting") {
    return (
      <ArenaMatchPage leave={leaveProps}>
        <DuelWaiting match={match} msLeft={openedAt + CHALLENGE_EXPIRES_MS - now} onCancel={leave} />
      </ArenaMatchPage>
    );
  }
  if (phase.kind === "countdown" || phase.kind === "break") {
    // Design M1 and M4: a full screen with only the X, mint behind the countdown.
    return (
      <div className={`relative mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom) ${phase.kind === "countdown" ? "bg-mint" : ""}`}>
        <div className="absolute top-4 right-4 z-40">
          <LeaveButton {...leaveProps} />
        </div>
        <main className="bd">
          {phase.kind === "countdown" ? <Countdown match={match} msLeft={phase.until - now} /> : <BetweenRounds match={match} msLeft={phase.until - now} />}
        </main>
      </div>
    );
  }
  return (
    <Frame title={title} onLeave={leave} question={question}>
      {phase.kind === "setup" && <Lobby match={match} onStart={() => void start()} />}
    </Frame>
  );
}

function isReadyToStart(match: Match): boolean {
  return match.status === "lobby" && (match.kind === "duel" || match.players.length >= match.maxPlayers);
}

function Frame({ title, onLeave, question, children }: { title: string; onLeave: () => void; question: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <GameTopBar title={title} onLeave={onLeave} leaveQuestion={question} leaveMessage="You leave this match. The others keep playing." />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">{children}</main>
    </div>
  );
}
