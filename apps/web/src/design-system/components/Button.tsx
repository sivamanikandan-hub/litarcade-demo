import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";

const VARIANTS = {
  /** Ink button: the main action on a screen. */
  primary: "bg-ink text-card shadow-card",
  /** White button: a quieter action such as "Back to KYN" (design .btn.o). */
  secondary: "bg-card text-ink shadow-card",
  /** Amber button: the welcoming main action on guest and invite screens (design .btn.y). */
  accent: "bg-amber text-ink shadow-card",
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: keyof typeof VARIANTS;
}

/** 52px tall button (canvas). Labels are a verb plus an object, with no "!" (copy voice). */
export function Button({ variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`flex min-h-13 w-full items-center justify-center gap-2 rounded-button px-4.5 font-sans text-base font-bold disabled:bg-off disabled:text-off-ink disabled:shadow-none ${VARIANTS[variant]}`}
    />
  );
}

/** The same button as a link to another screen (a button inside a link would confuse screen readers). */
export function ButtonLink({ to, variant = "primary", children }: { to: string; variant?: keyof typeof VARIANTS; children: ReactNode }) {
  return (
    <Link to={to} className={`flex min-h-13 w-full items-center justify-center gap-2 rounded-button px-4.5 font-sans text-base font-bold no-underline ${VARIANTS[variant]}`}>
      {children}
    </Link>
  );
}
