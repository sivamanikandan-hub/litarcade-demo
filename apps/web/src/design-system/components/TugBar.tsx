/**
 * Tug of war between two players (design D7): your share fills from the left in amber, theirs
 * is pink. The split comes from data, so it is one of the few inline styles, kept in design-system.
 */
export function TugBar({ mine, label }: { mine: number; label: string }) {
  const percent = Math.round(Math.min(Math.max(mine, 0), 1) * 100);
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="box-border flex h-4 overflow-hidden rounded-full border-3 border-ink bg-game-acrossdown">
      <span className="block h-full border-r-3 border-ink bg-amber transition-[width] duration-300" style={{ width: `${percent}%` }} />
    </div>
  );
}
