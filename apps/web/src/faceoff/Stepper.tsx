/** − value + for a small whole number (players, rounds). */
export function Stepper({ label, value, min, max, onChange, detail }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void; detail: string }) {
  return (
    <div className="flex items-center gap-3 rounded-card bg-card px-3 py-2.5 shadow-card">
      <span className="flex flex-1 flex-col">
        <b className="text-sm">{label}</b>
        <span className="text-xs text-muted">{detail}</span>
      </span>
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid size-9 place-items-center rounded-full bg-soft/10 text-xl font-bold ring-2 ring-ink disabled:opacity-40">
        −
      </button>
      <b aria-live="polite" className="w-6 text-center text-title">
        {value}
      </b>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid size-9 place-items-center rounded-full bg-amber text-xl font-bold ring-2 ring-ink disabled:opacity-40">
        +
      </button>
    </div>
  );
}
