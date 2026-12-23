/**
 * DEMO ONLY. Marks an opponent the demo plays for you, so nobody mistakes it for a real
 * player. The real Face-Off has real players only, never bots (Face-Off repo rule).
 */
export function BotChip() {
  return <span className="rounded-full bg-ink px-2 py-0.5 text-mini font-bold text-card">Bot</span>;
}

/**
 * One quiet line on Face-Off screens saying every opponent in the demo is a bot. It sits at the
 * foot of the screen so the screen otherwise matches the design.
 */
export function BotNotice() {
  return <p className="s m-0 text-center">Demo: every opponent here is a bot that plays on a timer.</p>;
}
