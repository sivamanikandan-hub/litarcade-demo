import { useState } from "react";
import { useNavigate } from "react-router";
import { CloseIcon } from "../icons/UiIcons";
import { ConfirmDialog } from "./ConfirmDialog";
import { IconButton } from "./IconButton";
import { BACK_TO_KYN_PATH } from "./TopBar";

/** The X at the top right of every screen: always asks first, then goes back to KYN (Jan, 10 Dec 2026). */
export function ExitButton() {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <IconButton label="Leave Lit Arcade" onClick={() => setAsking(true)}>
        <CloseIcon />
      </IconButton>
      <ConfirmDialog
        open={asking}
        title="Leave Lit Arcade and go back to KYN?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        onConfirm={() => navigate(BACK_TO_KYN_PATH)}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
