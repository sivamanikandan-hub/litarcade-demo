import { useEffect, useRef, useState } from "react";
import { ChatIcon } from "../../design-system";

/** Quick chat (design V6A): preset words and emojis only, so there is nothing to moderate. */
export const QUICK_EMOJIS = ["😂", "🔥", "😮", "👏", "😤", "🤯", "😎", "🥲"] as const;
export const QUICK_PHRASES = ["Good luck", "Nice word", "So close", "Well played", "Too fast", "One more round?", "GG", "Rematch?"] as const;
/** One message every 3 seconds, as the sheet says. */
const SEND_GAP_MS = 3_000;
/** How long a message floats over the board (design V6B). */
const SHOW_FOR_MS = 3_500;

export interface ChatBubble {
  readonly id: number;
  readonly from: string;
  readonly text: string;
  readonly at: number;
}

/**
 * Messages in this match. In the demo the bots also send a preset now and then (labelled with
 * their name and "Bot"); the real app would share them through the match server.
 */
export function useQuickChat(botNames: readonly string[]) {
  const [bubbles, setBubbles] = useState<readonly ChatBubble[]>([]);
  const [muted, setMuted] = useState(false);
  const [unread, setUnread] = useState(0);
  const lastSent = useRef(0);
  const nextId = useRef(1);

  const add = (from: string, text: string) => {
    const bubble = { id: nextId.current++, from, text, at: Date.now() };
    setBubbles((current) => [...current.filter((b) => Date.now() - b.at < SHOW_FOR_MS), bubble]);
  };

  useEffect(() => {
    if (muted || botNames.length === 0) return undefined;
    const timer = window.setInterval(() => {
      const name = botNames[Math.floor(Math.random() * botNames.length)] ?? "";
      const pool = [...QUICK_EMOJIS, ...QUICK_PHRASES];
      add(`${name} · Bot`, pool[Math.floor(Math.random() * pool.length)] ?? "GG");
      setUnread((n) => n + 1);
    }, 9_000);
    return () => window.clearInterval(timer);
  }, [muted, botNames]);

  // Old bubbles fade away.
  useEffect(() => {
    if (bubbles.length === 0) return undefined;
    const timer = window.setTimeout(() => setBubbles((current) => current.filter((b) => Date.now() - b.at < SHOW_FOR_MS)), SHOW_FOR_MS);
    return () => window.clearTimeout(timer);
  }, [bubbles]);

  const send = (text: string): boolean => {
    if (Date.now() - lastSent.current < SEND_GAP_MS) return false;
    lastSent.current = Date.now();
    add("You", text);
    return true;
  };

  return { bubbles: muted ? bubbles.filter((b) => b.from === "You") : bubbles, muted, setMuted, unread, clearUnread: () => setUnread(0), send };
}

/** The chat button in the live top bar, with a count of messages not yet seen. */
export function ChatButton({ unread, onOpen }: { unread: number; onOpen: () => void }) {
  return (
    <button type="button" aria-label={unread > 0 ? `Quick chat, ${unread} new` : "Quick chat"} onClick={onOpen} className="ib relative">
      <ChatIcon />
      {unread > 0 && <span className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-kyn-red px-1 text-tiny font-bold text-card">{unread}</span>}
    </button>
  );
}

/** Floating messages over the live board (design V6B). */
export function ChatBubbles({ bubbles }: { bubbles: readonly ChatBubble[] }) {
  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-24 z-20 flex flex-col items-center gap-1">
      {bubbles.map((b) => (
        <span key={b.id} className="flex animate-rise flex-col items-center">
          <span className={`rounded-xl bg-card px-3 py-1.5 font-bold shadow-dialog ${b.text.length <= 2 ? "text-2xl" : "text-sm"}`}>{b.text}</span>
          <span className="-mt-0.5 rounded-md bg-card px-1.5 text-tiny font-bold text-soft">{b.from}</span>
        </span>
      ))}
    </div>
  );
}

/** The quick chat sheet (design V6A). */
export function QuickChatSheet({ open, muted, onMute, onSend, onClose }: { open: boolean; muted: boolean; onMute: (muted: boolean) => void; onSend: (text: string) => boolean; onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  if (!open) return null;
  const pick = (text: string) => {
    if (onSend(text)) {
      setPicked(text);
      onClose();
    }
  };
  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-app">
      <button type="button" aria-label="Close quick chat" className="dim w-full border-0" onClick={onClose} />
      <div role="dialog" aria-label="Quick chat" className="sheet animate-sheet-up">
        <div className="flex items-center justify-between">
          <b className="text-lg">Quick chat</b>
          <label className="flex items-center gap-2 text-sm text-muted">
            Mute chat
            <input type="checkbox" role="switch" checked={muted} onChange={(e) => onMute(e.target.checked)} className="h-5 w-9 accent-ink" />
          </label>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {QUICK_EMOJIS.map((emoji) => (
            <button type="button" key={emoji} onClick={() => pick(emoji)} className="grid h-14 place-items-center rounded-r14 bg-sage text-2xl">
              {emoji}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_PHRASES.map((phrase) => (
            <button type="button" key={phrase} onClick={() => pick(phrase)} className={`h-11 rounded-r14 text-sm font-bold ${picked === phrase ? "bg-amber" : "bg-sage"}`}>
              {phrase}
            </button>
          ))}
        </div>
        <p className="s m-0 text-center">Everyone in the room sees it. One message every 3 seconds.</p>
      </div>
    </div>
  );
}
