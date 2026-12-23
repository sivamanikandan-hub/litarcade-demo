/** Round avatar with a player's initials, for players without a chosen look in a list. */
/** The design's .av tints: pink (plain), teal, green, yellow, violet. Picked from the name so a player keeps one colour. */
const TINTS = ["", "b", "g", "y", "v"] as const;

export function initialsOf(name: string): string {
  const capitals = name.match(/[A-Z]/g) ?? [];
  return (capitals.length >= 2 ? capitals.slice(0, 2).join("") : name.slice(0, 2)).toUpperCase();
}

export function InitialsAvatar({ name, size = "medium" }: { name: string; size?: "small" | "medium" }) {
  const tint = TINTS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];
  const box = size === "small" ? "size-8 text-xs" : "";
  return (
    <span aria-hidden="true" className={`av ${tint} ${box}`}>
      {initialsOf(name)}
    </span>
  );
}
