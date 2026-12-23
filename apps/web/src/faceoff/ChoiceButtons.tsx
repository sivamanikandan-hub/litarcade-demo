import type { ReactNode } from "react";

/** Big side-by-side choices in a settings card (design V2B "Time per round", "Who can join"). */
export function ChoiceButtons<Id extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: Id; label: string; icon?: ReactNode }[];
  value: Id;
  onChange: (id: Id) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`mt-2 grid gap-2 ${options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {options.map((option) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === option.id}
          key={option.id}
          onClick={() => onChange(option.id)}
          className={`flex h-11 items-center justify-center gap-1.5 rounded-r14 text-sm font-bold ${value === option.id ? "bg-ink text-card" : "bg-sage text-ink"}`}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}
