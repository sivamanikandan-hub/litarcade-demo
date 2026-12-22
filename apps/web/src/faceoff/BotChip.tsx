/**
 * DEMO ONLY. Marks an opponent the demo plays for you, so nobody mistakes it for a real
 * player. The real Face-Off has real players only, never bots (Face-Off repo rule).
 */
export function BotChip() {
  return <span className="rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">Bot</span>;
}

/** One line at the top of Face-Off screens saying every opponent in the demo is a bot. */
export function BotNotice() {
  return <p className="m-0 rounded-card bg-cream px-3 py-2 text-center text-xs font-semibold">Demo: every opponent here is a bot that plays on a timer.</p>;
}
