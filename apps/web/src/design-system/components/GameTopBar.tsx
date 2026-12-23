import { useState, type ReactNode } from "react";
import { BackIcon, CloseIcon, LineIcon } from "../icons/UiIcons";
import { ConfirmDialog } from "./ConfirmDialog";
import { IconButton } from "./IconButton";

interface GameTopBarProps {
  /** The game's name. */
  readonly title: string;
  /** The game's coloured icon chip before the name (design S2). Left out on How to play. */
  readonly chip?: ReactNode;
  /** The pill on the right: the clock while playing, "2.1K today" on How to play. */
  readonly pill?: ReactNode;
  readonly onLeave: () => void;
  readonly leaveQuestion: string;
  readonly leaveMessage: string;
}

/**
 * Top bar inside a game (design S2): back, the game's chip and name, the clock, and X. Back and
 * X both ask first (design S3) and go to Lit Arcade Home (Jan, 10 Dec 2026). Progress is kept on
 * the server, so leaving loses nothing.
 */
export function GameTopBar({ title, chip, pill, onLeave, leaveQuestion, leaveMessage }: GameTopBarProps) {
  const [asking, setAsking] = useState(false);
  return (
    <header className="top pb-1">
      <IconButton label="Back" onClick={() => setAsking(true)}>
        <BackIcon />
      </IconButton>
      {chip === undefined ? (
        <h1 className="h2 flex-1">{title}</h1>
      ) : (
        <span className="flex flex-1 items-center gap-2">
          {chip}
          <h1 className="m-0 text-base font-bold">{title}</h1>
        </span>
      )}
      {pill !== undefined && <span className="pill">{pill}</span>}
      <IconButton label="Leave game" onClick={() => setAsking(true)}>
        <CloseIcon />
      </IconButton>
      <ConfirmDialog
        open={asking}
        title={leaveQuestion}
        message={leaveMessage}
        icon={
          <span className="text-green-deep">
            <LineIcon size={26}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </LineIcon>
          </span>
        }
        confirmLabel="Leave"
        cancelLabel="Keep playing"
        onConfirm={onLeave}
        onCancel={() => setAsking(false)}
      />
    </header>
  );
}

/** The clock pill's face: a clock icon and the time. */
export function ClockPill({ text }: { text: string }) {
  return (
    <>
      <LineIcon size={14}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </LineIcon>
      <span className="tabular-nums">{text}</span>
    </>
  );
}
