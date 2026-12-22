import type { ReactNode } from "react";

/** White rounded card, the main building block of every screen. */
export function Card({ children }: { children: ReactNode }) {
  return <section className="flex flex-col gap-2 rounded-card bg-card p-3.5 shadow-card">{children}</section>;
}
