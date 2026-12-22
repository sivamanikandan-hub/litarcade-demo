/**
 * A row of choices where one is on (Today / Week, Global / Friends).
 * `size` "large" is the main switch at the top of a screen; "small" is a chip row under it.
 */
export function Segmented<Id extends string>({
  label,
  options,
  value,
  onChange,
  size = "large",
}: {
  label: string;
  options: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
  size?: "large" | "small";
}) {
  const base = size === "large" ? "min-h-11 flex-1 rounded-tab text-sm font-bold" : "min-h-9 flex-none rounded-full px-3.5 text-[13px] font-semibold";
  return (
    <div role="group" aria-label={label} className={`flex gap-1.5 ${size === "small" ? "-mx-1 overflow-x-auto px-1 pb-1" : ""}`}>
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            type="button"
            key={option.id}
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={`${base} whitespace-nowrap transition-colors duration-(--motion-quiet) ${on ? "bg-ink text-card" : "bg-card text-ink shadow-icon-button"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
