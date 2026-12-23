import type { ReactNode } from "react";

interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  /** One line under the title saying what happens (design S3). */
  readonly message?: string;
  /** Drawn in the round badge above the title. */
  readonly icon?: ReactNode;
  /** Action words, e.g. "Leave" / "Keep playing" (copy voice). */
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** The design's "are you sure?" card over a dimmed screen (S3). Escape or the cancel button closes it. */
export function ConfirmDialog({ open, title, message, icon, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-ink/40 px-6" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="flex w-full max-w-80 animate-rise flex-col items-center gap-2 rounded-3xl bg-card px-4.5 pt-5.5 pb-4.5 text-center text-ink shadow-dialog"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
      >
        {icon !== undefined && <span className="mb-1 grid h-14 w-14 place-items-center rounded-full bg-mint-mist">{icon}</span>}
        <h2 id="confirm-title" className="m-0 text-xl leading-x1-2 font-bold">
          {title}
        </h2>
        {message !== undefined && <p className="m-0 mb-2 text-size-13-5 leading-x1-45 text-muted">{message}</p>}
        <div className="mt-1 flex w-full gap-2">
          <button type="button" autoFocus onClick={onCancel} className="grid h-12.5 flex-1 place-items-center rounded-2xl bg-sage font-sans text-lead font-bold text-ink">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="grid h-12.5 flex-1 place-items-center rounded-2xl bg-ink font-sans text-lead font-bold text-card">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
