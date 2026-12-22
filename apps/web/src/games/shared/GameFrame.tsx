import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Card, GameTopBar } from "../../design-system";
import { useSession } from "../../features/session/SessionProvider";
import { gameInfo } from "../gameInfo";
import { usePlaySource } from "./playSource";
import { hasSeenHowToPlay, HowToPlaySheet } from "./HowToPlaySheet";

/** Where X goes after "Leave?" for each kind of play. */
const LEAVE_TO = { daily: "/", guest: "/guest/home", season: "/season", round: "/face-off" } as const;

/**
 * Full-screen frame every daily game uses: the top bar with X (asks first, goes Home),
 * How to play before the first game, then the game itself.
 */
export function GameFrame({ gameId, children }: { gameId: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { session } = useSession();
  const source = usePlaySource();
  const game = gameInfo(gameId);
  const [started, setStarted] = useState(() => hasSeenHowToPlay(gameId));
  const title = source?.title ?? game?.name ?? "";
  // In a Face-Off round the match screen draws the frame (its own top bar, timer and lane).
  if (source?.kind === "round") return <div className="flex flex-col gap-3">{children}</div>;
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <GameTopBar title={title} onLeave={() => navigate(LEAVE_TO[source?.kind ?? "daily"])} leaveQuestion={`Leave ${title}?`} />
      <main className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">
        {session.status === "loading" && <p className="text-muted">Loading…</p>}
        {(session.status === "guest" || session.status === "try_again") && (
          <Card>
            <p className="m-0">Open Lit Arcade from the KYN app to play and save your streak.</p>
          </Card>
        )}
        {session.status === "signed_in" &&
          (started || game === undefined ? children : <HowToPlaySheet gameId={gameId} colourClass={game.colourClass} initial={title.charAt(0)} onStart={() => setStarted(true)} />)}
      </main>
    </div>
  );
}
