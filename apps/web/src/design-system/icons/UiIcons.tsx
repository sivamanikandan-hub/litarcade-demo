/** Small line icons used across screens (prototype, 22 Dec 2026). Decorative: buttons carry their own labels. */
import type { ReactNode } from "react";

export function LineIcon({ size = 20, children }: { size?: number; children: ReactNode }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const HelpIcon = () => (
  <LineIcon>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 17h.01" />
  </LineIcon>
);
export const CloseIcon = () => (
  <LineIcon>
    <path d="M6 6l12 12M18 6L6 18" />
  </LineIcon>
);
export const BackIcon = () => (
  <LineIcon>
    <path d="M15 5l-7 7 7 7" />
  </LineIcon>
);
export const ShareIcon = () => (
  <LineIcon>
    <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </LineIcon>
);
export const SettingsIcon = () => (
  <LineIcon>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
  </LineIcon>
);
export const ArrowIcon = ({ size = 18 }: { size?: number }) => (
  <LineIcon size={size}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </LineIcon>
);
export const CheckIcon = ({ size = 14 }: { size?: number }) => (
  <LineIcon size={size}>
    <path d="M5 12l5 5 9-10" />
  </LineIcon>
);
export const FlameIcon = ({ size = 15 }: { size?: number }) => (
  <LineIcon size={size}>
    <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z" />
  </LineIcon>
);
export const CalendarIcon = () => (
  <LineIcon size={16}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </LineIcon>
);
export const LinkIcon = () => (
  <LineIcon>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </LineIcon>
);
export const SearchIcon = () => (
  <LineIcon>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </LineIcon>
);
/** Up arrow; rotate it for down (rank moves). */
export const ArrowUpIcon = ({ size = 18 }: { size?: number }) => (
  <LineIcon size={size}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </LineIcon>
);
export const CrownIcon = ({ size = 18 }: { size?: number }) => (
  <LineIcon size={size}>
    <path d="M3 7l4 5 5-7 5 7 4-5-2 12H5z" />
  </LineIcon>
);
export const LockIcon = ({ size = 20 }: { size?: number }) => (
  <LineIcon size={size}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </LineIcon>
);
export const MailIcon = () => (
  <LineIcon>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 7l9 6 9-6" />
  </LineIcon>
);
export const SparkIcon = () => (
  <LineIcon>
    <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
  </LineIcon>
);
export const StarIcon = () => (
  <LineIcon>
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </LineIcon>
);
export const PeopleIcon = () => (
  <LineIcon>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" />
  </LineIcon>
);
export const ChartIcon = () => (
  <LineIcon>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </LineIcon>
);
export const SwordsIcon = () => (
  <LineIcon>
    <path d="M4 4l10 10M4 4h4M4 4v4M20 4L10 14M20 4h-4M20 4v4M7 17l-3 3M17 17l3 3" />
  </LineIcon>
);
export const PlusIcon = () => (
  <LineIcon>
    <path d="M12 5v14M5 12h14" />
  </LineIcon>
);
export const GiftIcon = ({ size = 16 }: { size?: number }) => (
  <LineIcon size={size}>
    <rect x="3" y="8" width="18" height="13" rx="2" />
    <path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z" />
  </LineIcon>
);
export const ShieldIcon = () => (
  <LineIcon>
    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
  </LineIcon>
);
export const TrophyIcon = () => (
  <LineIcon>
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
  </LineIcon>
);

/** A gold Lit Coin. */
export function CoinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" className="flex-none">
      <circle cx="8" cy="8" r="7.3" className="fill-amber stroke-gold-deep" />
      <circle cx="8" cy="8" r="4.3" fill="none" strokeWidth="1.4" className="stroke-gold-deep" />
    </svg>
  );
}
