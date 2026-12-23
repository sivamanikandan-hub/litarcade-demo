import { useState } from "react";
import { ConfirmDialog, LineIcon } from "../../design-system";
import { usePlaySource } from "./playSource";

/**
 * Give up (untimed games) or End game (timed games). Always asks first.
 * Either way the game still counts as played for the streak (Jan, 15 Dec 2026).
 */
export function GiveUpButton({
  timed,
  onConfirm,
  className = "btn o sm self-center",
  label = timed ? "End round early" : "Give up",
}: {
  timed: boolean;
  onConfirm: () => void;
  /** The design draws it as a quiet outline button, or inside a game's own button row. */
  className?: string;
  /** The button's words; the design shortens it to "End" where space is tight (StackD). */
  label?: string;
}) {
  const [asking, setAsking] = useState(false);
  const inRound = usePlaySource()?.kind === "round";
  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className={className}>
        <LineIcon size={15}>
          <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
        </LineIcon>
        {label}
      </button>
      <ConfirmDialog
        open={asking}
        title={timed ? "End the game now?" : inRound ? "Give up this round?" : "Give up today's game?"}
        confirmLabel={timed ? "End game" : "Give up"}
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
