import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { BACK_TO_KYN_PATH, Button, ButtonLink } from "../../design-system";
import { useSession } from "../session/SessionProvider";
import { DISPLAY_NAME_RULE, welcomeApi } from "./welcomeApi";

/**
 * First visit (prototype A1-A3). In the real app, A1 is the KYN JWT sign-in; here it only
 * pauses, because the demo has no KYN. No "restore your progress" step in the demo (Jan, 22 Dec 2026).
 */
const SIGN_IN_PAUSE_MS = 1_200;

function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh max-w-app flex-col gap-3 px-5 pt-(--safe-top) pb-6">{children}</main>;
}

function KynBrand() {
  return (
    <span className="mt-6 flex items-center gap-1.5">
      <span className="-rotate-3 rounded-tag bg-kyn-red px-2 py-0.5 text-sm font-extrabold text-card">KYN</span>
      <b className="text-sm tracking-wider">LIT-ARCADE</b>
    </span>
  );
}

/** A1: signing in with KYN. */
export function SigningInScreen() {
  const navigate = useNavigate();
  useEffect(() => {
    const timer = window.setTimeout(() => navigate("/welcome/name", { replace: true }), SIGN_IN_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [navigate]);
  return (
    <Page>
      <KynBrand />
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <span aria-hidden="true" className="size-12 rounded-full border-4 border-line border-t-amber motion-safe:animate-spin" />
        <p className="m-0 font-bold">Signing you in with KYN…</p>
      </div>
    </Page>
  );
}

/** A2: the KYN sign-in link expired. */
export function SignInFailedScreen() {
  return (
    <Page>
      <KynBrand />
      <div className="flex flex-1 flex-col justify-center gap-3">
        <h1 className="m-0 text-heading font-extrabold">We couldn't sign you in</h1>
        <p className="m-0 text-sm">Your sign-in link has expired. This can happen if the app was left open for a while.</p>
        <ButtonLink to="/welcome">Try again</ButtonLink>
        <ButtonLink to={BACK_TO_KYN_PATH} variant="secondary">
          Back to KYN
        </ButtonLink>
        <p className="m-0 text-center text-xs text-muted">Still not working? Close and reopen the GAME tab.</p>
      </div>
    </Page>
  );
}

const SUGGESTIONS = ["AshaPlays", "Asha_R", "LetterQueen"];

/** A3: choose the name other players see. Name, username and photo stay KYN's. */
export function DisplayNameScreen() {
  const navigate = useNavigate();
  const { retry } = useSession();
  const [name, setName] = useState("WordyAsha");
  const [problem, setProblem] = useState(false);
  const valid = DISPLAY_NAME_RULE.test(name);
  const save = async () => {
    const saved = await welcomeApi.setDisplayName(name).catch(() => null);
    if (saved === null) return setProblem(true);
    retry();
    navigate("/", { replace: true });
  };
  return (
    <Page>
      <KynBrand />
      <h1 className="m-0 text-heading font-extrabold">Welcome to Lit Arcade</h1>
      <p className="m-0 text-sm">Choose the name other players see on leaderboards and in Face-Off.</p>
      <p className="m-0 rounded-card bg-card px-3 py-2.5 text-sm shadow-card">
        <b>Asha</b> <span className="text-muted">@asha.demo · from your KYN profile</span>
      </p>
      <label className="flex flex-col gap-1 text-sm font-bold">
        Display name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} autoComplete="off" className="rounded-tab bg-card px-3 py-2.5 text-lead ring-2 ring-ink" />
      </label>
      <p className={`m-0 text-xs ${valid ? "text-muted" : "text-kyn-red"}`}>3 to 16 letters or numbers. You can change it in Settings.</p>
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => setName(s)} className="rounded-full bg-card px-3 py-1.5 text-xs font-bold shadow-icon-button">
            {s}
          </button>
        ))}
      </div>
      {problem && <p className="m-0 text-sm text-kyn-red">Couldn't save that name. Try another.</p>}
      <div className="mt-auto">
        <Button disabled={!valid} onClick={() => void save()}>
          Continue
        </Button>
      </div>
    </Page>
  );
}
