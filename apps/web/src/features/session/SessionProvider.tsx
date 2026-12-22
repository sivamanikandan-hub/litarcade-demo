import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Profile } from "../../api/litArcadeApi";
import { resolveSession, type SessionState } from "./sessionFlow";

interface SessionContextValue {
  readonly session: SessionState;
  /** Loads the player again, e.g. after "Try again". */
  readonly retry: () => void;
  /** Shows a newly chosen look everywhere at once, after the server has saved it. */
  readonly showLook: (look: Profile["look"]) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/** Holds who is playing for the whole app. Screens read it with useSession(). */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>({ status: "loading" });

  const retry = useCallback(() => {
    setSession({ status: "loading" });
    void resolveSession().then(setSession);
  }, []);

  const showLook = useCallback((look: Profile["look"]) => {
    setSession((current) => (current.status === "signed_in" ? { ...current, profile: { ...current.profile, look } } : current));
  }, []);

  useEffect(() => {
    let active = true;
    void resolveSession().then((state) => {
      if (active) setSession(state);
    });
    return () => {
      active = false;
    };
  }, []);

  return <SessionContext.Provider value={{ session, retry, showLook }}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (value === null) throw new Error("useSession must be used inside SessionProvider");
  return value;
}
