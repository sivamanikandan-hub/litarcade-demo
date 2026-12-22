import { useNavigate } from "react-router";
import { BackTopBar, ButtonLink, InitialsAvatar } from "../design-system";
import { gameInfo } from "../games/gameInfo";
import { useLoad } from "../lib/useLoad";
import { faceOffApi, matchPathFor, type PublicRoom } from "./faceOffApi";

/** Find a game (prototype V4): public rooms anyone can join. */
export function FindScreen() {
  const navigate = useNavigate();
  const rooms = useLoad(() => faceOffApi.publicRooms(), "rooms");
  const join = async (room: PublicRoom) => {
    const match = await faceOffApi.join(room.code);
    navigate(matchPathFor(match.id));
  };
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Public rooms" onBack={() => navigate("/face-off")} />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">
        {rooms.state.status === "loading" && <p className="text-muted">Loading…</p>}
        {rooms.state.status === "failed" && <p>We couldn't load rooms.</p>}
        {rooms.state.status === "ready" && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {rooms.state.data.rooms.map((room) => (
              <li key={room.code} className="flex items-center gap-2.5 rounded-card bg-card px-3 py-2.5 shadow-card">
                <InitialsAvatar name={room.host} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-sm">{room.name}</b>
                  <span className="text-xs text-muted">
                    {gameInfo(room.gameId)?.name} · {room.seated}/{room.maxPlayers}
                  </span>
                </span>
                <button type="button" onClick={() => void join(room)} className="rounded-full bg-amber px-4 py-1.5 text-sm font-bold ring-2 ring-ink">
                  Join
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-col items-center gap-2 pt-3">
          <span className="text-sm">No room that suits you?</span>
          <ButtonLink to="/face-off/host" variant="secondary">
            Host a game
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
