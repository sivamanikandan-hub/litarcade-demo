import type { ReactNode } from "react";
import { ExitButton } from "./ExitButton";
/**
 * Top bar for a screen opened from a tab (such as Your look from You): a back arrow on the
 * left goes straight back, because nothing is lost by leaving. Games use GameTopBar instead,
 * whose X always asks first (Jan, 10 Dec 2026).
 */
export function BackTopBar({ title, onBack, actions, exit = true }: { title: string; onBack: () => void; actions?: ReactNode; exit?: boolean }) {
  return (
    <header className="top">
      <button
        type="button"
        aria-label="Go back"
        onClick={onBack}
        className="grid size-11 place-items-center rounded-full bg-card shadow-icon-button"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <h1 className="h2 ml-1 flex-1 text-xl">{title}</h1>
      {actions}
      {exit && <ExitButton />}
    </header>
  );
}
