import { Button, Card } from "../../design-system";

/** Shown while a game loads, or if it couldn't. */
export function GameLoadState({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  if (!failed) return <p className="text-muted">Loading…</p>;
  return (
    <Card>
      <p className="m-0">We couldn't load today's game.</p>
      <Button onClick={onRetry}>Try again</Button>
    </Card>
  );
}
