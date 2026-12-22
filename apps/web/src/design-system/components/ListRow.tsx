import type { ReactNode } from "react";
import { Link } from "react-router";

const ROW = "flex min-h-12 items-center gap-2.5 rounded-tab bg-card px-3 py-2.5 text-sm font-semibold text-ink no-underline shadow-icon-button";

/** A white row in a list: icon, label, and something on the right (count, arrow). Links when `to` is set. */
export function ListRow({ icon, label, detail, end, to, onClick }: { icon?: ReactNode; label: ReactNode; detail?: ReactNode; end?: ReactNode; to?: string; onClick?: () => void }) {
  const body = (
    <>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{label}</span>
        {detail !== undefined && <span className="truncate text-xs font-medium text-muted">{detail}</span>}
      </span>
      {end}
    </>
  );
  if (to !== undefined) return <Link to={to} className={ROW}>{body}</Link>;
  if (onClick !== undefined) return <button type="button" onClick={onClick} className={`${ROW} w-full text-left`}>{body}</button>;
  return <div className={ROW}>{body}</div>;
}
