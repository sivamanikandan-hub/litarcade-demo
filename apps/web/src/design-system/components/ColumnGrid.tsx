import type { ReactNode } from "react";

/**
 * A grid whose column count comes from data (e.g. a crossword's width), which a fixed
 * Tailwind class can't express. The only inline style allowed, kept here in design-system.
 */
export function ColumnGrid({
  columns,
  label,
  className = "mx-auto grid w-full gap-0.5",
  children,
}: {
  columns: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="grid" aria-label={label} className={className} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {children}
    </div>
  );
}
