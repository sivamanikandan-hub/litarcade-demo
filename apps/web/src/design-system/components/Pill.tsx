import type { ReactNode } from "react";

/** Small white pill with a soft shadow: coin balance, streak, short facts. */
export function Pill({ children, tone = "white" }: { children: ReactNode; tone?: "white" | "cream" | "mint" | "ink" }) {
  const tones = { white: "bg-card text-ink", cream: "bg-cream text-ink", mint: "bg-mint-pale text-green-deep", ink: "bg-ink text-card" } as const;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold whitespace-nowrap shadow-icon-button ${tones[tone]}`}>{children}</span>;
}
