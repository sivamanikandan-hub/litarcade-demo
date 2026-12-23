import type { ReactNode } from "react";
import { BackIcon, ExitButton, LeaveButton } from "../../design-system";

/**
 * The duel "arena" page (design D1 to D11): a mint arena with soft rays behind everything
 * (Jan, 14 Dec: one mint colour, soft blend), a back button, an outlined arcade title and the X.
 */
export function ArenaPage({ title, onBack, children }: { title: string; onBack?: () => void; children: ReactNode }) {
  return (
    <div className="relative mx-auto flex min-h-dvh max-w-app flex-col overflow-hidden pt-(--safe-top) pb-(--safe-bottom)">
      <div aria-hidden="true" className="arena" />
      <div className="alay">
        <header className="top">
          {onBack !== undefined && (
            <button type="button" aria-label="Go back" onClick={onBack} className="ib">
              <BackIcon />
            </button>
          )}
          <h1 className="ah m-0 ml-1 flex-1 text-2xl">{title}</h1>
          <ExitButton />
        </header>
        <main className="bd gap-3">{children}</main>
      </div>
    </div>
  );
}

/** Small black tag with amber italic letters ("CHALLENGE A FRIEND"). */
export function ArenaTag({ children }: { children: ReactNode }) {
  return <span className="atag self-start">{children}</span>;
}

/**
 * A duel in progress (design D3 to D10): the same arena, with the Lit Arcade bar and a "1 vs 1"
 * tag. The X asks first, because leaving a duel hands the win to the other player.
 */
export function ArenaMatchPage({ leave, children }: { leave: { question: string; message: string; onLeave: () => void }; children: ReactNode }) {
  return (
    <div className="relative mx-auto flex h-dvh max-w-app flex-col overflow-hidden pt-(--safe-top) pb-(--safe-bottom)">
      <div aria-hidden="true" className="arena" />
      <div className="alay">
        <header className="top px-4 pt-3.5 pb-2">
          <span aria-hidden="true" className="brand">
            <span className="kt">KYN</span>
            <b>LIT-ARCADE</b>
            <span className="pill k px-2 py-0.75 text-tiny shadow-none">1 vs 1</span>
          </span>
          <h1 className="sr-only">1 vs 1</h1>
          <LeaveButton {...leave} />
        </header>
        {children}
      </div>
    </div>
  );
}
