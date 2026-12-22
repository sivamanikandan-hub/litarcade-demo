import { useState } from "react";
import { Button, ConfirmDialog } from "../../design-system";
import { usePlaySource } from "./playSource";

/**
 * Give up (untimed games) or End game (timed games). Always asks first.
 * Either way the game still counts as played for the streak (Jan, 15 Dec 2026).
 */
export function GiveUpButton({ timed, onConfirm }: { timed: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  const inRound = usePlaySource()?.kind === "round";
  const label = timed ? "End game" : "Give up";
  return (
    <>
      <Button variant="secondary" onClick={() => setAsking(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={asking}
        title={timed ? "End the game now?" : inRound ? "Give up this round?" : "Give up today's game?"}
        confirmLabel={label}
        cancelLabel="Keep playing"
        onConfirm={() => {
          setAsking(false);
          onConfirm();
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
