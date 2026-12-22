import { useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

/**
 * Top bar inside a game: the game's name, and X at the top right. In a game, X goes
 * to Lit Arcade Home and always asks first (Jan, 10 Dec 2026). Progress is kept on
 * the server, so leaving loses nothing.
 */
export function GameTopBar({ title, onLeave, leaveQuestion = "Leave the game?" }: { title: string; onLeave: () => void; leaveQuestion?: string }) {
  const [asking, setAsking] = useState(false);
  return (
    <header className="flex items-center gap-2.5 px-4 pt-4 pb-0.5">
      <h1 className="m-0 flex-1 text-xl font-extrabold">{title}</h1>
      <button
        type="button"
        aria-label="Leave game"
        onClick={() => setAsking(true)}
        className="grid size-11 place-items-center rounded-full bg-card shadow-icon-button"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <ConfirmDialog
        open={asking}
        title={leaveQuestion}
        confirmLabel="Leave"
        cancelLabel="Stay"
        onConfirm={onLeave}
        onCancel={() => setAsking(false)}
      />
    </header>
  );
}
