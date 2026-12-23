/**
 * − value + for a small whole number (players, rounds), as a card (design V2B). With `dots`,
 * a row of dots shows the value out of the maximum (players).
 */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  detail,
  dots = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  detail: string;
  dots?: boolean;
}) {
  const round = "grid h-11 w-11 place-items-center rounded-full bg-sage text-heading font-bold disabled:opacity-40";
  return (
    <div className="flex flex-col rounded-card bg-card p-3 shadow-card">
      <span className="text-mini font-bold tracking-t06em text-soft uppercase">{label}</span>
      <div className="my-1.5 flex items-center justify-between">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={round}>
          −
        </button>
        <b aria-live="polite" className="text-size-32 leading-none">
          {value}
        </b>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={round}>
          +
        </button>
      </div>
      {dots && (
        <div aria-hidden="true" className="flex justify-center gap-0.75">
          {Array.from({ length: max }, (_, i) => (
            <span key={i} className={`box-border h-2 w-2 rounded-full border border-ink ${i < value ? "bg-ink" : ""}`} />
          ))}
        </div>
      )}
      <span className="mt-auto pt-1.5 text-center text-mini text-soft">{detail}</span>
    </div>
  );
}
