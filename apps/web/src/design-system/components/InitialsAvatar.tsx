/** Round avatar with a player's initials, for players without a chosen look in a list. */
const TINTS = ["bg-game-acrossdown", "bg-game-one-by-one", "bg-game-sudoku", "bg-game-vowel-hunt", "bg-game-tile-match", "bg-amber", "bg-mint"] as const;

export function initialsOf(name: string): string {
  const capitals = name.match(/[A-Z]/g) ?? [];
  return (capitals.length >= 2 ? capitals.slice(0, 2).join("") : name.slice(0, 2)).toUpperCase();
}

export function InitialsAvatar({ name, size = "medium" }: { name: string; size?: "small" | "medium" }) {
  const tint = TINTS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];
  const box = size === "small" ? "size-8 text-xs" : "size-9 text-sm";
  return (
    <span aria-hidden="true" className={`grid flex-none place-items-center rounded-full font-bold text-ink ring-2 ring-ink ring-inset ${box} ${tint}`}>
      {initialsOf(name)}
    </span>
  );
}
