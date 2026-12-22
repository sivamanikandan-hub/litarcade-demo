import type { ReactElement } from "react";

/**
 * The six avatar background scenes (Jan, 14 Dec 2026), drawn as SVG so they are crisp,
 * tiny and need no image files. Colours live here because these are artwork, not UI.
 */
const SCENES: Record<string, ReactElement> = {
  meadow: (
    <>
      <rect width="100" height="100" fill="#cfeefa" />
      <circle cx="78" cy="22" r="10" fill="#fdd65b" />
      <path d="M0 70 Q25 55 50 68 T100 62 V100 H0Z" fill="#9fdc8a" />
      <path d="M0 82 Q30 70 60 82 T100 78 V100 H0Z" fill="#58c47f" />
    </>
  ),
  ocean: (
    <>
      <rect width="100" height="100" fill="#bfe6ff" />
      <path d="M0 60 Q12 54 25 60 T50 60 T75 60 T100 60 V100 H0Z" fill="#4fb3e8" />
      <path d="M0 75 Q12 69 25 75 T50 75 T75 75 T100 75 V100 H0Z" fill="#2a86c9" />
    </>
  ),
  mountain_night: (
    <>
      <rect width="100" height="100" fill="#1d2550" />
      <circle cx="20" cy="18" r="1.2" fill="#fff" />
      <circle cx="45" cy="10" r="1" fill="#fff" />
      <circle cx="70" cy="24" r="1.2" fill="#fff" />
      <circle cx="88" cy="12" r="1" fill="#fff" />
      <circle cx="80" cy="18" r="6" fill="#f3f0c8" />
      <path d="M0 85 L25 45 L45 75 L65 35 L100 85 V100 H0Z" fill="#3b4a86" />
    </>
  ),
  action_burst: (
    <>
      <rect width="100" height="100" fill="#fdae19" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M50 50 L46 -20 L54 -20Z" fill="#fff3c4" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="12" fill="#f58e62" />
    </>
  ),
  paint_splash: (
    <>
      <rect width="100" height="100" fill="#fff7ef" />
      <circle cx="22" cy="28" r="16" fill="#f5a7bc" />
      <circle cx="78" cy="30" r="12" fill="#b8a9ff" />
      <circle cx="70" cy="78" r="18" fill="#7fd8c0" />
      <circle cx="24" cy="80" r="10" fill="#fdae19" />
    </>
  ),
  rocket_run: (
    <>
      <rect width="100" height="100" fill="#2b1d50" />
      <circle cx="15" cy="20" r="1" fill="#fff" />
      <circle cx="60" cy="12" r="1.2" fill="#fff" />
      <circle cx="85" cy="40" r="1" fill="#fff" />
      <path d="M10 95 L70 30" stroke="#f58e62" strokeWidth="6" strokeLinecap="round" />
      <path d="M68 32 L80 18 L84 28Z" fill="#f3f0c8" />
    </>
  ),
};

export function LookBackground({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      {SCENES[id] ?? SCENES["meadow"]}
    </svg>
  );
}
