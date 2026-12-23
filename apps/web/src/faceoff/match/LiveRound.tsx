import { useEffect, useMemo, useState } from "react";
import { LeaveButton } from "../../design-system";
import { GAME_CATALOG } from "../../games/catalog";
import { PlaySourceProvider } from "../../games/shared/playSource";
import { faceOffApi, type LiveLane, type Match } from "../faceOffApi";
import { ArenaMatchPage } from "../arena/ArenaPage";
import { DuelBoard } from "../duel/DuelBoard";
import { LiveBoard } from "./LiveBoard";
import { ChatBubbles, ChatButton, QuickChatSheet, useQuickChat } from "./QuickChat";

/** How often the live lane refreshes during a round. */
const LANE_REFRESH_MS = 1_500;

/**
 * A live round (design V6 for rooms, D7 for duels): the Lit Arcade bar with quick chat and X,
 * the live board (round clock and a ring per player), and the game itself, the same screen as
 * the daily game.
 */
export function LiveRound({ match, msLeft, onPlayEnded, leave }: { match: Match; msLeft: number; onPlayEnded: () => void; leave: LeaveProps }) {
  const lane = useLiveLane(match.id, match.currentRound);
  const Screen = GAME_CATALOG.find((g) => g.id === match.gameId)?.Screen;
  const botNames = useMemo(() => match.players.filter((p) => p.isBot).map((p) => p.name), [match.players]);
  const chat = useQuickChat(botNames);
  const [chatOpen, setChatOpen] = useState(false);
  const game =
    Screen === undefined ? null : (
      <PlaySourceProvider key={match.currentRound} kind="round" basePath={faceOffApi.roundBase(match.id, match.currentRound)} onEnded={onPlayEnded} renderResult={roundDone}>
        <Screen />
      </PlaySourceProvider>
    );
  if (match.kind === "duel") {
    // Duels (design D7): the arena, the duel board and the game; no quick chat is drawn here.
    return (
      <ArenaMatchPage leave={leave}>
        <DuelBoard match={match} lane={lane} msLeft={msLeft} />
        <main className="bd gap-1.75 pt-2.5 pb-3">{game}</main>
      </ArenaMatchPage>
    );
  }
  return (
    <div className="relative mx-auto flex h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <header className="top px-4 pt-3.5 pb-2">
        <span aria-hidden="true" className="brand flex-1">
          <span className="kt">KYN</span>
          <b>LIT-ARCADE</b>
          <span className="pill k px-2 py-0.75 text-tiny shadow-none">Face-Off</span>
        </span>
        <h1 className="sr-only">Face-Off round {match.currentRound}</h1>
        <ChatButton
          unread={chat.unread}
          onOpen={() => {
            chat.clearUnread();
            setChatOpen(true);
          }}
        />
        <LeaveButton question={leave.question} message={leave.message} onLeave={leave.onLeave} />
      </header>
      <LiveBoard match={match} lane={lane} msLeft={msLeft} />
      <ChatBubbles bubbles={chat.bubbles} />
      <main className="bd gap-2 pt-2.5 pb-3.5">{game}</main>
      <QuickChatSheet open={chatOpen} muted={chat.muted} onMute={chat.setMuted} onSend={chat.send} onClose={() => setChatOpen(false)} />
    </div>
  );
}

/** What the X does, and what it asks first. */
export interface LeaveProps {
  readonly question: string;
  readonly message: string;
  readonly onLeave: () => void;
}

/** Your part of the round is over; the others may still be playing. */
function roundDone(_play: unknown, headline: string | undefined) {
  return (
    <p className="m-0 rounded-card bg-mint-pale px-3.5 py-3 text-center text-sm font-bold text-green-deep">{headline !== undefined && `${headline} · `}You're done. Places show when the round ends.</p>
  );
}

function useLiveLane(matchId: string, round: number): LiveLane {
  const [lane, setLane] = useState<LiveLane>([]);
  useEffect(() => {
    let active = true;
    const refresh = () =>
      faceOffApi.live(matchId, round).then(
        (answer) => active && setLane(answer.lane),
        () => undefined,
      );
    void refresh();
    const timer = window.setInterval(() => void refresh(), LANE_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [matchId, round]);
  return lane;
}
