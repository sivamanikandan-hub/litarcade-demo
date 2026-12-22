import type { ComponentType } from "react";
import { NavLink } from "react-router";

export interface TabBarItem {
  readonly path: string;
  readonly label: string;
  readonly Icon: ComponentType;
}

/**
 * The floating bottom bar. The active tab is ink with white text (canvas).
 * NavLink sets aria-current="page" on the active tab for screen readers.
 */
export function TabBar({ items }: { items: readonly TabBarItem[] }) {
  return (
    <nav
      aria-label="Lit Arcade tabs"
      className="fixed inset-x-3 bottom-[calc(12px+var(--safe-bottom))] mx-auto flex h-16 max-w-tab-bar items-center gap-1 rounded-tab-bar bg-card px-1.5 shadow-tab-bar"
    >
      {items.map(({ path, label, Icon }) => (
        <NavLink
          key={path}
          to={path}
          end
          className={({ isActive }) =>
            [
              "flex h-[50px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-tab text-[11px] no-underline transition-colors duration-(--motion-quiet)",
              isActive ? "bg-ink font-bold text-card" : "font-semibold text-muted",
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
