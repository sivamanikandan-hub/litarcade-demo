import type { ReactNode } from "react";

/**
 * The amber sunburst behind podium figures and result cards (prototype R1, S4B). Artwork, so
 * its colours live here. Rays turn slowly unless the player asked for reduced motion.
 */
const TONES = {
  amber: { base: "#fdae19", ray: "#ffd25e" },
  mint: { base: "#58c47f", ray: "#8fdca8" },
  lilac: { base: "#b8a9ff", ray: "#d4cbff" },
} as const;

export function Sunburst({ children, tone = "amber" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  const { base, ray } = TONES[tone];
  return (
    <div className="relative overflow-hidden rounded-hero shadow-card ring-2 ring-ink" style={{ background: base }}>
      <svg aria-hidden="true" viewBox="-100 -100 200 200" className="absolute top-1/2 left-1/2 size-[180%] -translate-1/2 motion-safe:animate-[spin_40s_linear_infinite]">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M0 0 L-12 -140 L12 -140Z" fill={ray} transform={`rotate(${i * 22.5})`} />
        ))}
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}
