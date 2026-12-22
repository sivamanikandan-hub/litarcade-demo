import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { BackTopBar, InitialsAvatar } from "../../design-system";
import { useLoad } from "../../lib/useLoad";
import { chatApi, type ChatRoom } from "./chatApi";

/**
 * One chat room (prototype C2). Players pick a preset line, an emoji or a sticker; there is
 * no free typing, so nothing needs filtering (Jan, 11 Dec 2026).
 */
export function ChatRoomScreen() {
  const { roomId = "" } = useParams();
  const navigate = useNavigate();
  const room = useLoad(() => chatApi.room(roomId), roomId);
  const [sending, setSending] = useState(false);
  const [showStickers, setShowStickers] = useState(false);

  const send = async (text: string) => {
    setSending(true);
    try {
      room.replace(await chatApi.send(roomId, text));
      setShowStickers(false);
    } catch {
      // Not sent; the player can tap again.
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title={room.state.status === "ready" ? room.state.data.name : "Chat"} onBack={() => navigate("/chat")} />
      {room.state.status === "loading" && <p className="px-4 text-muted">Loading…</p>}
      {room.state.status === "failed" && <p className="px-4">This room is closed until you finish today's game.</p>}
      {room.state.status === "ready" && (
        <>
          <Messages room={room.state.data} />
          <div className="flex flex-col gap-1.5 px-4 pt-2 pb-4">
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {room.state.data.presets.map((text) => (
                <button key={text} type="button" disabled={sending} onClick={() => void send(text)} className="min-h-9 flex-none rounded-tab bg-card px-3 text-chip font-bold whitespace-nowrap shadow-icon-button">
                  {text}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {room.state.data.emojis.map((emoji) => (
                <button key={emoji} type="button" aria-label={`Send ${emoji}`} disabled={sending} onClick={() => void send(emoji)} className="min-h-10 flex-1 rounded-tab bg-card text-xl shadow-icon-button">
                  {emoji}
                </button>
              ))}
              <button type="button" aria-expanded={showStickers} onClick={() => setShowStickers((s) => !s)} className="min-h-10 flex-2 rounded-tab bg-card text-chip font-bold shadow-icon-button">
                🏆 Stickers
              </button>
            </div>
            {showStickers && (
              <div className="grid grid-cols-6 gap-1.5">
                {room.state.data.stickers.map((sticker) => (
                  <button key={sticker} type="button" aria-label={`Send sticker ${sticker}`} disabled={sending} onClick={() => void send(sticker)} className="aspect-square rounded-tab bg-cream text-2xl">
                    {sticker}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Messages({ room }: { room: ChatRoom }) {
  return (
    <ol aria-label="Messages" className="m-0 flex flex-1 list-none flex-col justify-end gap-2 overflow-y-auto px-4 py-3">
      {room.messages.map((message) => (
        <li key={message.id} className={`flex items-end gap-2 ${message.mine ? "flex-row-reverse" : ""}`}>
          {!message.mine && <InitialsAvatar name={message.from} size="small" />}
          <span className={`flex max-w-3/4 flex-col rounded-card px-3 py-2 shadow-icon-button ${message.mine ? "bg-ink text-card" : "bg-card"}`}>
            {!message.mine && <b className="text-xs">{message.from}</b>}
            <span className={/^\p{Extended_Pictographic}$/u.test(message.text) ? "text-3xl" : "text-sm"}>{message.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
