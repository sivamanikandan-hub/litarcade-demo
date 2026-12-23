import { useState } from "react";
import { CloseIcon, LineIcon } from "../icons/UiIcons";
import { ConfirmDialog } from "./ConfirmDialog";
import { IconButton } from "./IconButton";

/** The X in a game or match. It always asks first (design S3, X4), then runs `onLeave`. */
export function LeaveButton({ question, message, onLeave }: { question: string; message: string; onLeave: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <IconButton label="Leave game" onClick={() => setAsking(true)}>
        <CloseIcon />
      </IconButton>
      <ConfirmDialog
        open={asking}
        title={question}
        message={message}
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
    </>
  );
}
