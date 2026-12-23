import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { BackTopBar, InitialsAvatar } from "../design-system";
import { gameInfo } from "../games/gameInfo";
import { useLoad } from "../lib/useLoad";
import { faceOffApi, matchPathFor, type PublicRoom } from "./faceOffApi";

/** Find a game (design V4): public rooms anyone can join, filtered by game. */
export function FindScreen() {
  const navigate = useNavigate();
  const rooms = useLoad(() => faceOffApi.publicRooms(), "rooms");
  const [filter, setFilter] = useState<string>("all");
  const join = async (room: PublicRoom) => {
    const match = await faceOffApi.join(room.code);
    navigate(matchPathFor(match.id));
  };
  const all = rooms.state.status === "ready" ? rooms.state.data.rooms : [];
  // Tabs for "All" and the games that have open rooms right now (at most two, as drawn).
  const gameTabs = [...new Set(all.map((room) => room.gameId))].slice(0, 2);
  const shown = filter === "all" ? all : all.filter((room) => room.gameId === filter);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Public rooms" onBack={() => navigate("/face-off")} />
      <main className="bd gap-2">
        {rooms.state.status === "loading" && <p className="t">Loading…</p>}
        {rooms.state.status === "failed" && <p className="t">We couldn't load rooms.</p>}
        {rooms.state.status === "ready" && (
          <>
            <div role="radiogroup" aria-label="Show rooms" className="seg">
              {[{ id: "all", label: "All" }, ...gameTabs.map((id) => ({ id, label: gameInfo(id)?.name ?? id }))].map((tab) => (
                <button type="button" role="radio" aria-checked={filter === tab.id} key={tab.id} onClick={() => setFilter(tab.id)} className="contents">
                  <span className={filter === tab.id ? "on" : ""}>{tab.label}</span>
                </button>
              ))}
            </div>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {shown.map((room) => (
                <li key={room.code} className="lr">
                  <InitialsAvatar name={room.host} />
                  <div className="grow">
                    <div className="truncate">{room.name}</div>
                    <span className="s">
                      {gameInfo(room.gameId)?.name} · {room.seated}/{room.maxPlayers}
                    </span>
                  </div>
                  <button type="button" onClick={() => void join(room)} className="btn v sm">
                    Join
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="t mt-auto pt-3 text-center text-xs">
          No room that suits you?{" "}
          <Link to="/face-off/host" className="font-bold text-ink underline">
            Host a game
          </Link>
        </p>
      </main>
    </div>
  );
}
