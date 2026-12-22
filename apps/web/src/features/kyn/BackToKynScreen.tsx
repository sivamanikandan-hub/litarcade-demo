import { useSearchParams } from "react-router";
import { ButtonLink } from "../../design-system";

/**
 * DEMO STAND-IN for leaving to the KYN app (prototype X2, K2). In the real app, X and KYN
 * event cards hand over to the KYN app through the app bridge; there is nothing to show here.
 */
export function BackToKynScreen() {
  const [params] = useSearchParams();
  const event = params.get("event");
  return (
    <main className="mx-auto flex min-h-dvh max-w-app flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="-rotate-3 rounded-tag bg-kyn-red px-3 py-1 text-xl font-extrabold text-card">KYN</span>
      <h1 className="m-0 text-heading font-extrabold">{event === null ? "Back in the KYN app" : "KYN opens the event"}</h1>
      <p className="m-0 text-sm text-muted">
        In the KYN app, this is where KYN takes over{event === null ? "" : " and shows the event page"}. This demo build stays here instead.
      </p>
      <ButtonLink to="/">Back to Lit Arcade</ButtonLink>
    </main>
  );
}
