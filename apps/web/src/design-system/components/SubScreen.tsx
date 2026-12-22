import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { BackTopBar } from "./BackTopBar";

/** A full-screen page opened from a tab (no tab bar): back arrow, title, and the page body. */
export function SubScreen({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title={title} onBack={() => navigate(-1)} actions={actions} />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-6">{children}</main>
    </div>
  );
}

/** The usual loading and failed lines for a page that loads its data. */
export function LoadingLine({ failed, what }: { failed: boolean; what: string }) {
  return failed ? <p className="m-0">We couldn't load {what}. Pull down or go back and try again.</p> : <p className="m-0 text-muted">Loading…</p>;
}
