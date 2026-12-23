import { useState } from "react";
import { LinkIcon } from "../../../design-system";
import { shareText } from "../share";

interface ShareSheetProps {
  readonly open: boolean;
  /** "KYNdicto · Mon, 14 Dec". */
  readonly title: string;
  /** "4/6 · 13-day streak". Never the answer, so a share can't spoil today's game. */
  readonly line: string;
  readonly onClose: () => void;
}

/** Where the game lives: this demo's own address, so a shared link opens the same build. */
const gameLink = () => `${window.location.origin}${import.meta.env.BASE_URL}`;

/** Share your result (design S6): a preview card over the result, and a sheet with the ways to share. */
export function ShareSheet({ open, title, line, onClose }: ShareSheetProps) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;
  const message = `${title}: ${line}. Can you beat it? ${gameLink()}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-app">
      <button type="button" aria-label="Close share" className="dim w-full border-0" onClick={onClose} />
      <div aria-hidden="true" className="absolute top-12 right-9 left-9 z-46 flex animate-rise flex-col items-center gap-2.5 rounded-sheet bg-mint p-5 text-ink shadow-dialog">
        <b className="text-lg">{title}</b>
        <b className="text-heading">{line}</b>
        <span className="text-xs font-bold text-soft">Play on Lit Arcade</span>
      </div>
      <div role="dialog" aria-label="Share" className="sheet z-46 animate-sheet-up">
        <b className="text-lg">Share</b>
        <div className="flex gap-2">
          {/* Opens WhatsApp only when the player taps it; the demo itself calls no outside service. */}
          <a className="btn sm flex-1" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <button type="button" className="btn o sm flex-1 shadow-icon-button" onClick={() => void copy()}>
            <LinkIcon /> {copied ? "Copied" : "Copy link"}
          </button>
          <button type="button" className="btn o sm flex-1 shadow-icon-button" onClick={() => void shareText(message)}>
            More
          </button>
        </div>
      </div>
    </div>
  );
}
