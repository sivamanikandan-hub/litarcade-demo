import { litArcadeApi, type Profile } from "../../api/litArcadeApi";

export type SessionState =
  | { readonly status: "loading" }
  | { readonly status: "signed_in"; readonly profile: Profile }
  | { readonly status: "guest" } // browser without the KYN app: solo play only, nothing saved
  | { readonly status: "try_again" }; // the data could not be loaded

/**
 * Works out who is playing when Lit Arcade opens.
 * DEMO BUILD: there is no KYN sign-in; the demo always plays as its sample player.
 * The real flow (KYN app JWT, then a Lit Arcade session) lives in the private Lit Arcade repo.
 */
export async function resolveSession(): Promise<SessionState> {
  try {
    return { status: "signed_in", profile: await litArcadeApi.getMe() };
  } catch {
    return { status: "try_again" };
  }
}
