import { Link } from "react-router";
import { InitialsAvatar, LockIcon, TabScreen } from "../../design-system";
import { useLoad } from "../../lib/useLoad";
import { chatApi, type RoomSummary } from "./chatApi";

/**
 * Chat tab (prototype C1): the Lit Arcade Lounge, today's spoiler rooms (open only after you
 * finish that game). Our own chat, not KYN's (Jan, 11 Dec 2026).
 */
export function ChatScreen() {
  const rooms = useLoad(chatApi.rooms);
  return (
    <TabScreen title="Chat">
      {rooms.state.status === "loading" && <p className="text-muted">Loading…</p>}
      {rooms.state.status === "failed" && <p>We couldn't load chat.</p>}
      {rooms.state.status === "ready" && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {rooms.state.data.map((room) => (
            <li key={room.id}>
              <RoomRow room={room} />
            </li>
          ))}
        </ul>
      )}
      <p className="m-0 text-xs text-muted">Be respectful. Reports are reviewed by the Lit Arcade team.</p>
    </TabScreen>
  );
}

function RoomRow({ room }: { room: RoomSummary }) {
  const body = (
    <>
      {room.locked ? (
        <span aria-hidden="true" className="grid size-9 flex-none place-items-center rounded-full bg-key">
          <LockIcon />
        </span>
      ) : (
        <InitialsAvatar name={room.name} />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate text-lead">{room.name}</b>
        <span className="truncate text-xs text-muted">
          {room.locked ? "Finish today's game to join" : room.kind === "spoilers" ? "Contains spoilers · unlocked" : room.lastLine}
        </span>
      </span>
      {room.unread > 0 && <span className="grid size-7 place-items-center rounded-full bg-cream text-xs font-bold">{room.unread}</span>}
    </>
  );
  const row = "flex min-h-16 items-center gap-3 rounded-card bg-card px-3 py-2.5 text-ink no-underline shadow-card";
  return room.locked ? (
    <div className={`${row} opacity-80`} aria-disabled="true">
      {body}
    </div>
  ) : (
    <Link to={`/chat/${room.id}`} className={row}>
      {body}
    </Link>
  );
}
