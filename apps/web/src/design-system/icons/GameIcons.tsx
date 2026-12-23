import type { ReactNode } from "react";

/** Each daily game's line icon, drawn exactly as on the design canvas (board 13). */
const GAME_ICON_PATHS: Readonly<Record<string, ReactNode>> = {
  kyndicto: <path d="M6 16l4-12 4 12M7.5 12h5M14 18l2.5 2.5L22 15" />,
  stackd: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  one_by_one: <path d="M4 7V4h16v3M9 20h6M12 4v16" />,
  dictokyn: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="8" cy="10" r="1.3" />
      <circle cx="12" cy="7.5" r="1.3" />
      <circle cx="16" cy="10" r="1.3" />
      <path d="M12 21a3 3 0 0 1 0-6h2a3 3 0 0 0 3-3" />
    </>
  ),
  vowel_hunt: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    </>
  ),
  tile_match: (
    <>
      <rect height="12" rx="2" width="12" x="8" y="8" />
      <path d="M16 8V4H4v12h4" />
    </>
  ),
  sudoku: (
    <>
      <rect height="18" rx="2" width="18" x="3" y="3" />
      <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
    </>
  ),
  across_down: (
    <>
      <rect height="18" rx="2" width="18" x="3" y="3" />
      <path d="M3 9h18M9 9v12M15 15h6v6" />
    </>
  ),
};

/** A daily game's icon. Decorative: the game's name is always written next to it. */
export function GameIcon({ gameId, size = 17 }: { gameId: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {GAME_ICON_PATHS[gameId] ?? <circle cx="12" cy="12" r="9" />}
    </svg>
  );
}
