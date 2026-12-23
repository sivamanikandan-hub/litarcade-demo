import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import type { PlayView } from "../../api/gamesApi";
import { ArrowIcon, Button, ButtonLink, CheckIcon, ExitButton, FlameIcon, GameIcon, GiftIcon, LockIcon, LookBackground, PlayerAvatar, ShareIcon } from "../../design-system";
import { assetUrl } from "../../lib/assetUrl";
import { useLoad } from "../../lib/useLoad";
import { friendsApi } from "../friends/friendsApi";
import { useSession } from "../session/SessionProvider";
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

/** G1: guest welcome, on the design's mint page. */
export function GuestWelcomeScreen() {
  return (
    <main className="bd mx-auto min-h-dvh max-w-app justify-end gap-4 bg-mint pb-7 text-ink">
      <span className="flex items-center gap-2">
        <span className="-rotate-3 rounded-xl bg-kyn-red px-3 py-1 text-hero font-extrabold text-card">KYN</span>
        <b className="text-heading">LIT-ARCADE</b>
      </span>
      <h1 className="h m-0 text-3xl">New word puzzles every day</h1>
      <p className="t m-0 text-forest">Build a streak, earn Lit Coins and climb the leaderboard with your friends.</p>
      <Link to="/guest/play" className="btn y">
        Play today's puzzle
      </Link>
      <Link to={GET_KYN_PATH} className="btn o text-ink">
        Open in the KYN app
      </Link>
      <Link to="/guest/home" className="text-center text-sm font-bold text-ink">
        Look around first
      </Link>
    </main>
  );
}

/** G2: guest Home. One puzzle is open; everything else is in the KYN app. */
export function GuestHomeScreen() {
  const guestGame = GAMES_INFO.find((g) => g.id === GUEST_GAME);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col">
      <div className="top">
        <span className="pill k">Guest</span>
        <Link to={GET_KYN_PATH} className="btn y sm">
          Get the KYN app
        </Link>
      </div>
      <main className="bd gap-2.5">
        <h1 className="h2 m-0">Today's puzzle</h1>
        {guestGame !== undefined && (
          <Link to="/guest/play" className={`gt min-h-24 flex-row items-center gap-3 text-ink no-underline ${guestGame.colourClass}`}>
            <span className="grid size-15 place-items-center rounded-r18 bg-card">
              <GameIcon gameId={guestGame.id} size={28} />
            </span>
            <span className="flex flex-1 flex-col">
              <b className="text-title font-extrabold">{guestGame.name}</b>
              <span className="s">{guestGame.line}</span>
            </span>
            <ArrowIcon />
          </Link>
        )}
        <h2 className="h2 m-0 mt-1.5">In the KYN app</h2>
        <ul aria-label="In the KYN app" className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
          {[...GAMES_INFO.filter((g) => g.id !== GUEST_GAME).map((g) => ({ id: g.id, name: g.name, line: g.line })), { id: "face_off", name: "Face-Off", line: "Play live with friends" }].map((g) => (
            <li key={g.id} className="gt bg-key">
              <span className="text-soft">
                <LockIcon size={16} />
              </span>
              <b>{g.name}</b>
              <span className="s">{g.line}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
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

/** I1: a friend's invite link opens in a browser: their avatar on the ocean, then the challenge. */
export function InviteLandingScreen() {
  const { name = "A friend" } = useParams();
  const inviter = useLoad(() => friendsApi.profile(name), name);
  const avatarId = inviter.state.status === "ready" ? inviter.state.data.avatarId : null;
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-app flex-col">
      <div className="absolute inset-x-0 top-0 h-82.5 overflow-hidden rounded-b-r30">
        <LookBackground id="ocean" />
        {avatarId !== null && <img src={assetUrl(`looks/avatars/${avatarId}.webp`)} alt="" className="absolute bottom-0 left-1/2 size-55 -translate-x-1/2 object-cover object-bottom" />}
      </div>
      <span className="relative z-2 flex items-center gap-2 px-4.5 pt-4.5">
        <span className="-rotate-3 rounded-r10 bg-kyn-red px-2.5 py-0.75 text-lg font-extrabold text-card">KYN</span>
        <b className="text-base text-card">LIT-ARCADE</b>
      </span>
      <div className="bd relative z-2 mt-60 gap-3">
        <div className="card items-center gap-1 p-3.5 text-center">
          <span className="s">{name} invited you</span>
          <h1 className="m-0 text-heading leading-x1-2 font-extrabold">Can you beat {name} at today's KYNdicto?</h1>
          <span className="mt-1 flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-chip font-bold">{name} solved it in 3 of 6 tries</span>
        </div>
        <div className="lr px-3 py-2.5">
          <span className="grid size-10 flex-none place-items-center rounded-xl bg-game-kyndicto">
            <GameIcon gameId="kyndicto" size={20} />
          </span>
          <span className="grow">
            <b className="block">KYNdicto</b>
            <span className="s">Guess the 5-letter word in 6 tries</span>
          </span>
          <span className="s">About 2 min</span>
        </div>
        <Link to={`/guest/play?from=${encodeURIComponent(name)}`} className="btn y mt-auto">
          Play KYNdicto
        </Link>
        <p className="s m-0 text-center">No sign-up needed to play.</p>
      </div>
    </main>
  );
}

/** I4: joined through a friend's link: friends now, day 1, welcome coins. */
export function InviteJoinedScreen() {
  const { name = "your friend" } = useParams();
  const friend = useLoad(() => friendsApi.profile(name), name);
  const friendAvatar = friend.state.status === "ready" ? friend.state.data.avatarId : null;
  const { session } = useSession();
  const myLook = session.status === "signed_in" ? session.profile.look : null;
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col">
      <div className="top">
        <span className="brand">
          <span className="kt">KYN</span>
          <b>LIT-ARCADE</b>
        </span>
        <ExitButton />
      </div>
      <main className="bd items-center gap-2.5 pt-2 pb-7.5 text-center motion-safe:animate-rise">
        <span className="flex items-center">
          {myLook !== null && <PlayerAvatar avatarId={myLook.avatarId} backgroundId={myLook.backgroundId} label="You" />}
          {friendAvatar !== null && (
            <span className="-ml-4.5">
              <PlayerAvatar avatarId={friendAvatar} backgroundId="ocean" label={name} />
            </span>
          )}
        </span>
        <h1 className="h m-0">You're in</h1>
        <p className="t m-0 max-w-70">You and {name} are now friends on Lit Arcade.</p>
        <ul className="card m-0 box-border w-full list-none gap-2.5 text-left">
          <JoinedRow tint="bg-peach-pale" icon={<FlameIcon size={16} />} label="Streak" value="Day 1" />
          <JoinedRow tint="bg-cream" icon={<GiftIcon />} label="Welcome bonus" value="+50 LC" />
        </ul>
        <Link to="/you/looks" className="btn mt-auto w-full">
          Choose your avatar
        </Link>
        <Link to="/" className="font-bold text-ink underline">
          Go to Home
        </Link>
      </main>
    </div>
  );
}

function JoinedRow({ tint, icon, label, value }: { tint: string; icon: ReactNode; label: string; value: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className={`grid size-7.5 flex-none place-items-center rounded-r10 ${tint}`}>{icon}</span>
      <span className="flex-1">{label}</span>
      <b>{value}</b>
    </li>
  );
}
