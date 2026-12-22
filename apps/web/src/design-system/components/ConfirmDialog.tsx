interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  /** Action words, e.g. "Leave" / "Stay" (copy voice). */
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** A small "are you sure?" sheet over a dimmed screen. Escape or the cancel button closes it. */
export function ConfirmDialog({ open, title, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-80 max-w-full rounded-card bg-card p-5 text-ink shadow-tab-bar"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
      >
        <h2 id="confirm-title" className="mt-0 mb-4 text-lg font-extrabold">
          {title}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="min-h-12 flex-1 rounded-button bg-key font-sans font-bold"
          >
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="min-h-12 flex-1 rounded-button bg-ink font-sans font-bold text-card">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
