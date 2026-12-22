import type { ReactNode } from "react";
import { Link } from "react-router";

const ROUND = "grid size-11 flex-none place-items-center rounded-full bg-card text-ink shadow-icon-button";

/** 44px round white button (canvas). `label` is read out by screen readers. */
export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={ROUND}>
      {children}
    </button>
  );
}

/** The same round button, as a link to another screen. */
export function IconLink({ label, to, children }: { label: string; to: string; children: ReactNode }) {
  return (
    <Link aria-label={label} to={to} className={ROUND}>
      {children}
    </Link>
  );
}
