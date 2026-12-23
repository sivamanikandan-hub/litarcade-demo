import type { ComponentType } from "react";
import { NavLink, useLocation } from "react-router";

export interface TabBarItem {
  readonly path: string;
  readonly label: string;
  readonly Icon: ComponentType;
}

/**
 * The floating bottom bar. The active tab is ink with white text (canvas). The ink pill slides
 * from the old tab to the new one (design motion "tab"). NavLink sets aria-current="page".
 */
export function TabBar({ items }: { items: readonly TabBarItem[] }) {
  const { pathname } = useLocation();
  const active = items.findIndex((item) => item.path === pathname);
  return (
    <nav
      aria-label="Lit Arcade tabs"
      className="fixed inset-x-3 isolate bottom-[calc(12px+var(--safe-bottom))] mx-auto flex h-16 max-w-tab-bar items-center gap-1 rounded-tab-bar bg-card px-1.5 shadow-tab-bar"
    >
      {active >= 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1.75 left-1.5 -z-1 h-[50px] rounded-tab bg-ink transition-transform duration-(--motion-move) ease-spring motion-reduce:transition-none"
          // Each tab is an equal share of the bar after the 6px sides and 4px gaps; the pill moves one share at a time.
          style={{ width: `calc((100% - 12px - ${(items.length - 1) * 4}px) / ${items.length})`, transform: `translateX(calc(${active} * (100% + 4px)))` }}
        />
      )}
      {items.map(({ path, label, Icon }) => (
        <NavLink
          key={path}
          to={path}
          end
          className={({ isActive }) =>
            [
              "flex h-[50px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-tab text-[11px] no-underline transition-colors duration-(--motion-quiet)",
              isActive ? "font-bold text-card" : "font-semibold text-muted",
            ].join(" ")
          }
        >
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
