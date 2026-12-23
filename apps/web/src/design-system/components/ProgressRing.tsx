import type { ReactNode } from "react";

/**
 * A ring that fills clockwise with progress (design V6 live lane). The fill comes from data, which
 * a fixed class can't express, so it is one of the few inline styles, kept here in design-system.
 */
export function ProgressRing({ fraction, className = "", children }: { fraction: number; className?: string; children: ReactNode }) {
  const percent = Math.round(Math.min(Math.max(fraction, 0), 1) * 100);
  return (
    <span
      className={`relative grid h-8.5 w-8.5 place-items-center rounded-full ${className}`}
      style={{ background: `conic-gradient(var(--color-ink) ${percent}%, color-mix(in srgb, var(--color-ink) 13%, transparent) 0)` }}
    >
      {children}
    </span>
  );
}
