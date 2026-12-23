import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Card, ClockPill, GameIcon, GameTopBar, LineIcon } from "../../design-system";
import { useSession } from "../../features/session/SessionProvider";
import { gameInfo } from "../gameInfo";
import { ClockSlotProvider } from "./gameChrome";
import { FriendsToday } from "./FriendsToday";
import { usePlaySource } from "./playSource";
import { hasSeenHowToPlay, HowToPlaySheet } from "./HowToPlaySheet";

/** Where back and X go after "Leave?" for each kind of play. */
const LEAVE_TO = { daily: "/", guest: "/guest/home", season: "/season", round: "/face-off" } as const;

/**
 * Full-screen frame every daily game uses (design S1, S2): How to play before the first game,
 * then the top bar (back, the game's chip, the clock, X), "Friends today", the one-line rule,
 * and the game itself.
 */
export function GameFrame({ gameId, children }: { gameId: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { session } = useSession();
  const source = usePlaySource();
  const game = gameInfo(gameId);
  const [started, setStarted] = useState(() => hasSeenHowToPlay(gameId));
  const [clock, setClock] = useState<string | null>(null);
  const title = source?.title ?? game?.name ?? "";
  // In a Face-Off round the match screen draws the frame (its own top bar, timer and lane).
  if (source?.kind === "round") return <div className="flex min-h-0 flex-1 flex-col gap-2">{children}</div>;
  const showHowTo = session.status === "signed_in" && !started && game !== undefined;
  const leave = {
    onLeave: () => navigate(LEAVE_TO[source?.kind ?? "daily"]),
    leaveQuestion: `Leave ${title}?`,
    leaveMessage: "You'll go to Lit Arcade Home. Your game is saved, so you can finish before midnight.",
  };
  // A fixed height (scrolling if needed) lets the board fill what is left and shrink to fit.
  return (
    <div className="mx-auto flex h-dvh max-w-app flex-col overflow-y-auto pt-(--safe-top) pb-(--safe-bottom)">
      {showHowTo ? (
        <GameTopBar title={title} pill={<TodayPill />} {...leave} />
      ) : (
        <GameTopBar
          title={title}
          chip={
            <span className={`grid h-8.5 w-8.5 flex-none place-items-center rounded-r10 text-ink ${game?.colourClass ?? "bg-card"}`}>
              <GameIcon gameId={gameId} />
            </span>
          }
          {...(clock === null ? {} : { pill: <ClockPill text={clock} /> })}
          {...leave}
        />
      )}
      {session.status === "signed_in" && !showHowTo && game !== undefined && source?.kind !== "guest" && <FriendsToday gameId={gameId} colourClass={game.colourClass} />}
      <main className="bd gap-2 pb-3.5">
        {session.status === "loading" && <p className="t">Loading…</p>}
        {(session.status === "guest" || session.status === "try_again") && (
          <Card>
            <p className="m-0">Open Lit Arcade from the KYN app to play and save your streak.</p>
          </Card>
        )}
        {session.status === "signed_in" &&
          (showHowTo ? (
            <HowToPlaySheet gameId={gameId} colourClass={game.colourClass} onStart={() => setStarted(true)} />
          ) : (
            <>
              {game?.caption !== undefined && <p className="m-0 text-center text-mini font-bold tracking-t06em text-soft uppercase">{game.caption}</p>}
              <ClockSlotProvider onClock={setClock}>{children}</ClockSlotProvider>
            </>
          ))}
      </main>
    </div>
  );
}

/** "2.1K today" on How to play: how many people played this game today (sample number in the demo). */
function TodayPill() {
  return (
    <>
      <LineIcon size={14}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a7 7 0 0 1 4 6.5" />
      </LineIcon>
      2.1K today
    </>
  );
}
