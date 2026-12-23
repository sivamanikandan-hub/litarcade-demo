/** Chunky pressable choices (design D2 "Best of 3", "3 min"): the chosen one is amber and pressed in. */
export function ArcadeChoices<Id extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2">
      {options.map((option) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === option.id}
          key={option.id}
          onClick={() => onChange(option.id)}
          className={`grid h-11 flex-1 place-items-center rounded-xl border-3 border-ink text-sm font-extrabold ${
            value === option.id ? "translate-y-0.5 bg-amber shadow-inset-top" : "bg-card shadow-drop-3"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
