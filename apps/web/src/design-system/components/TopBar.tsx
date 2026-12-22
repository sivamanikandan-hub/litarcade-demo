import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { CloseIcon, HelpIcon } from "../icons/UiIcons";
import { ConfirmDialog } from "./ConfirmDialog";
import { IconButton } from "./IconButton";

/** Where X goes outside a game: back to the KYN app (Jan, 10 Dec 2026). The demo shows a stand-in page. */
export const BACK_TO_KYN_PATH = "/back-to-kyn";

/**
 * Top bar of a tab screen. Home and Face-Off show the KYN tag and LIT-ARCADE wordmark
 * (`title` hidden, still read out); other tabs show their title. X sits top right everywhere
 * and always asks first (Jan, 10 Dec 2026).
 */
export function TopBar({ title, brand = false, badge, actions }: { title: string; brand?: boolean; badge?: string; actions?: ReactNode }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  return (
    <header className="flex items-center gap-2.5 px-4 pt-4 pb-0.5">
      {brand ? (
        <>
          <IconButton label="How Lit Arcade works" onClick={() => navigate("/help")}>
            <HelpIcon />
          </IconButton>
          <h1 className="sr-only">{title}</h1>
          <span aria-hidden="true" className="flex flex-1 items-center gap-1.5 whitespace-nowrap">
            <span className="-rotate-3 rounded-tag bg-kyn-red px-2 py-0.5 text-sm font-extrabold tracking-wide text-card">KYN</span>
            <b className="text-xs font-extrabold">LIT-ARCADE</b>
            {badge !== undefined && <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-card">{badge}</span>}
          </span>
        </>
      ) : (
        <h1 className="m-0 flex-1 text-[22px] font-extrabold">{title}</h1>
      )}
      {actions}
      <IconButton label="Leave Lit Arcade" onClick={() => setAsking(true)}>
        <CloseIcon />
      </IconButton>
      <ConfirmDialog
        open={asking}
        title="Leave Lit Arcade and go back to KYN?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        onConfirm={() => navigate(BACK_TO_KYN_PATH)}
        onCancel={() => setAsking(false)}
      />
    </header>
  );
}
