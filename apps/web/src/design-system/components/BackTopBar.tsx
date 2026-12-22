import type { ReactNode } from "react";
/**
 * Top bar for a screen opened from a tab (such as Your look from You): a back arrow on the
 * left goes straight back, because nothing is lost by leaving. Games use GameTopBar instead,
 * whose X always asks first (Jan, 10 Dec 2026).
 */
export function BackTopBar({ title, onBack, actions }: { title: string; onBack: () => void; actions?: ReactNode }) {
  return (
    <header className="flex items-center gap-2.5 px-4 pt-4 pb-0.5">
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
      <h1 className="m-0 flex-1 text-xl font-extrabold">{title}</h1>
      {actions}
    </header>
  );
}
