import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import type { PlayView } from "../../api/gamesApi";
import { ArrowIcon, Button, ButtonLink, CheckIcon, LockIcon, ShareIcon } from "../../design-system";
import { KyndictoScreen } from "../../games/kyndicto/KyndictoScreen";
import { GAMES_INFO } from "../../games/gameInfo";
import { PlaySourceProvider } from "../../games/shared/playSource";
import { shareText } from "../../games/shared/share";

/**
 * Guests: Lit Arcade opened in a browser, not the KYN app (prototype G1-G5), and a friend's
 * invite link (I1-I4). Guests play solo only and nothing is credited to an account (Jan,
 * 11 Dec 2026); streak and coins start when they join in the KYN app.
 */
export const GUEST_PATH = "/guest";
/** Only KYNdicto is open to guests (live guest rule: one free puzzle). */
const GUEST_GAME = "kyndicto";
const GET_KYN_PATH = "/guest/app";

function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh max-w-app flex-col gap-3 px-5 pt-(--safe-top) pb-6">{children}</main>;
}

function Brand({ guest = false }: { guest?: boolean }) {
  return (
    <span className="mt-4 flex items-center gap-1.5">
      <span className="-rotate-3 rounded-tag bg-kyn-red px-2 py-0.5 text-sm font-extrabold text-card">KYN</span>
      <b className="flex-1 text-sm tracking-wider">LIT-ARCADE</b>
      {guest && <span className="rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">Guest</span>}
    </span>
  );
}

/** G1: guest welcome. */
export function GuestWelcomeScreen() {
  return (
    <Page>
      <Brand />
      <div className="flex flex-1 flex-col justify-center gap-3">
        <h1 className="m-0 text-hero font-extrabold">New word puzzles every day</h1>
        <p className="m-0 text-sm">Build a streak, earn Lit Coins and climb the leaderboard with your friends.</p>
      </div>
      <ButtonLink to={`/guest/play`}>Play today's puzzle</ButtonLink>
      <ButtonLink to={GET_KYN_PATH} variant="secondary">
        Open in the KYN app
      </ButtonLink>
      <Link to="/guest/home" className="text-center text-sm font-bold text-ink">
        Look around first
      </Link>
    </Page>
  );
}

/** G2: guest Home. One puzzle is open; everything else is in the KYN app. */
export function GuestHomeScreen() {
  return (
    <Page>
      <Brand guest />
      <Link to={GET_KYN_PATH} className="rounded-card bg-amber px-3 py-2 text-sm font-bold text-ink no-underline shadow-card">
        Get the KYN app to keep your streak <ArrowIcon size={14} />
      </Link>
      <h2 className="m-0 text-title font-extrabold">Today's puzzle</h2>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {GAMES_INFO.map((g) => (
          <li key={g.id}>
            {g.id === GUEST_GAME ? (
              <Link to="/guest/play" className="flex items-center gap-2.5 rounded-card bg-card px-3 py-3 text-ink no-underline shadow-card ring-2 ring-ink">
                <span className={`grid size-9 place-items-center rounded-tab font-extrabold ${g.colourClass}`}>{g.name[0]}</span>
                <span className="flex flex-1 flex-col">
                  <b>{g.name}</b>
                  <span className="text-xs">{g.line}</span>
                </span>
                <ArrowIcon />
              </Link>
            ) : (
              <div className="flex items-center gap-2.5 rounded-tab bg-card px-3 py-2 text-muted shadow-icon-button">
                <span className={`grid size-7 place-items-center rounded-tag text-xs font-extrabold text-ink opacity-60 ${g.colourClass}`}>{g.name[0]}</span>
                <span className="flex-1 text-sm">{g.name}</span>
                <span className="flex items-center gap-1 text-xs">
                  <LockIcon size={13} /> In the KYN app
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Page>
  );
}

/** G2 → play: the same KYNdicto screen, on the guest's own puzzle store. */
export function GuestPlayScreen() {
  const [params] = useSearchParams();
  const from = params.get("from");
  return (
    <PlaySourceProvider kind="guest" basePath={`/api/guest/games/${GUEST_GAME}`} renderResult={(play) => <GuestResult play={play} invitedBy={from} />}>
      <KyndictoScreen />
    </PlaySourceProvider>
  );
}

/** G3, or I3 when a friend's link brought them: keep this streak, join the KYN app. */
function GuestResult({ play, invitedBy }: { play: PlayView<unknown>; invitedBy: string | null }) {
  const solved = play.result?.solved === true;
  return (
    <section className="flex flex-col gap-2.5 motion-safe:animate-rise">
      <h2 className="m-0 text-center text-heading font-extrabold">{solved ? "Solved" : "So close"}</h2>
      <div className="flex flex-col gap-1.5 rounded-card bg-cream p-3.5 shadow-card">
        <b>{invitedBy === null ? "Keep this streak going" : `Join ${invitedBy} on Lit Arcade`}</b>
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
          {(invitedBy === null
            ? ["Day 1 is saved in this browser", "Get the KYN app to keep it", "Earn Lit Coins and play every game"]
            : ["Your game today counts when you join", "Keep today as Day 1 of your streak", "50 LC welcome bonus", `Rematch ${invitedBy} in a 1 vs 1 duel`]
          ).map((line) => (
            <li key={line} className="flex items-center gap-1.5">
              <span className="text-green-deep">
                <CheckIcon size={14} />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
      <ButtonLink to={invitedBy === null ? "/guest/claim" : `/invite/${encodeURIComponent(invitedBy)}/joined`}>{invitedBy === null ? "Get the KYN app" : "Join on the KYN app"}</ButtonLink>
      {invitedBy === null ? (
        <Button variant="secondary" onClick={() => void shareText("I played today's KYNdicto on Lit Arcade. Your turn!")}>
          <ShareIcon /> Share result
        </Button>
      ) : (
        <ButtonLink to="/guest/home" variant="secondary">
          Maybe later
        </ButtonLink>
      )}
    </section>
  );
}

const COMPARE = [
  ["Daily puzzle", true],
  ["All daily games", false],
  ["Face-Off", false],
  ["Lit Coins", false],
  ["Streak restore", false],
] as const;

/** G4: what the KYN app adds. */
export function GuestVsAppScreen() {
  return (
    <Page>
      <Brand guest />
      <h1 className="m-0 text-heading font-extrabold">More in the KYN app</h1>
      <table className="w-full border-separate border-spacing-y-1 text-sm">
        <thead>
          <tr className="text-xs text-muted">
            <th className="text-left font-semibold" />
            <th className="font-semibold">Guest</th>
            <th className="font-semibold">App</th>
          </tr>
        </thead>
        <tbody>
          {COMPARE.map(([what, guest]) => (
            <tr key={what} className="bg-card">
              <td className="rounded-l-tab px-3 py-2 font-semibold">{what}</td>
              <td className="text-center">{guest ? <CheckIcon size={16} /> : "–"}</td>
              <td className="rounded-r-tab text-center text-green-deep">
                <CheckIcon size={16} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-auto">
        <ButtonLink to="/guest/claim">Get the KYN app</ButtonLink>
      </div>
    </Page>
  );
}

/** G5: a code that carries the browser's progress into the app, if it doesn't move by itself. */
export function GuestClaimScreen() {
  const code = "K7QM2X";
  return (
    <Page>
      <Brand guest />
      <h1 className="m-0 text-heading font-extrabold">Your progress is waiting</h1>
      <p className="m-0 text-sm">Install KYN and open the GAME tab. Your streak and scores transfer automatically. If they don't, enter this code in the app.</p>
      <b className="rounded-card bg-card py-4 text-center text-big tracking-widest shadow-card">{code}</b>
      <Button variant="secondary" onClick={() => void navigator.clipboard?.writeText(code)}>
        Copy code
      </Button>
      <p className="m-0 text-center text-xs text-muted">Valid for 7 days</p>
      <div className="mt-auto">
        <ButtonLink to="/back-to-kyn">Get the KYN app</ButtonLink>
      </div>
    </Page>
  );
}

/** I1: a friend's invite link opens in a browser. */
export function InviteLandingScreen() {
  const { name = "A friend" } = useParams();
  return (
    <Page>
      <Brand />
      <div className="flex flex-1 flex-col justify-center gap-3">
        <span className="w-fit rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">{name.toUpperCase()} INVITED YOU</span>
        <h1 className="m-0 text-hero font-extrabold">Can you beat {name} at today's KYNdicto?</h1>
        <p className="m-0 rounded-card bg-card px-3 py-2.5 text-sm shadow-card">
          {name} solved it in 3 of 6 tries. Guess the 5-letter word in 6 tries, about 2 min.
        </p>
      </div>
      <ButtonLink to={`/guest/play?from=${encodeURIComponent(name)}`}>Play KYNdicto</ButtonLink>
      <p className="m-0 text-center text-xs text-muted">No sign-up needed to play.</p>
    </Page>
  );
}

/** I4: joined through a friend's link: friends now, day 1, welcome coins. */
export function InviteJoinedScreen() {
  const { name = "your friend" } = useParams();
  return (
    <Page>
      <Brand />
      <div className="flex flex-1 flex-col justify-center gap-3 motion-safe:animate-rise">
        <h1 className="m-0 text-hero font-extrabold">You're in</h1>
        <p className="m-0 text-sm">You and {name} are now friends on Lit Arcade.</p>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          <li className="rounded-tab bg-card px-3 py-2 shadow-icon-button">
            <b>Streak</b> · Day 1
          </li>
          <li className="rounded-tab bg-card px-3 py-2 shadow-icon-button">
            <b>Welcome bonus</b> · +50 LC
          </li>
        </ul>
      </div>
      <ButtonLink to="/you/looks">Choose your avatar</ButtonLink>
      <ButtonLink to="/" variant="secondary">
        Go to Home
      </ButtonLink>
    </Page>
  );
}
