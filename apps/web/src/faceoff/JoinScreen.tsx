import { useState } from "react";
import { useNavigate } from "react-router";
import { BackTopBar, InitialsAvatar } from "../design-system";
import { gameInfo } from "../games/gameInfo";
import { useLoad } from "../lib/useLoad";
import { faceOffApi, matchPathFor } from "./faceOffApi";

const CODE_LENGTH = 4;

/**
 * Join with a code (design V3): the host's 4-letter room code, typed into four tiles. A public
 * room shows a preview as soon as its code is complete; a private room shows only after joining.
 */
export function JoinScreen() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const rooms = useLoad(() => faceOffApi.publicRooms(), "rooms");
  const preview = rooms.state.status === "ready" ? rooms.state.data.rooms.find((room) => room.code === code) : undefined;
  const join = async () => {
    try {
      const match = await faceOffApi.join(code);
      navigate(matchPathFor(match.id), { replace: true });
    } catch {
      setProblem("No open room has that code. Check it with the host.");
    }
  };
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Join with a code" onBack={() => navigate("/face-off")} />
      <main className="bd gap-3.5">
        <p className="t">Ask the host for the 4-letter room code.</p>
        {/* One real text box over the four tiles, so phone keyboards, paste and screen readers all work. */}
        <div className="relative flex justify-center gap-2">
          {Array.from({ length: CODE_LENGTH }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`tile h-17 w-15 text-size-28 ${i === code.length ? "inset-ring-2 inset-ring-ink" : ""} ${code[i] === undefined ? "text-gray-soft" : ""}`}
            >
              {code[i] ?? "_"}
            </span>
          ))}
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/[^a-z]/gi, "").slice(0, CODE_LENGTH).toUpperCase());
              setProblem(null);
            }}
            autoCapitalize="characters"
            autoComplete="off"
            inputMode="text"
            aria-label="Room code"
            className="absolute inset-0 h-full w-full cursor-text opacity-0"
          />
        </div>
        {preview !== undefined && (
          <div className="card flex-row items-center gap-2.5">
            <InitialsAvatar name={preview.host} />
            <div className="flex-1">
              <b>{preview.name}</b>
              <p className="s">
                {gameInfo(preview.gameId)?.name} · {preview.seated} of {preview.maxPlayers} joined
              </p>
            </div>
          </div>
        )}
        {problem !== null && <p className="m-0 text-sm text-kyn-red">{problem}</p>}
        <p className="s m-0">Sample codes in this demo: BLZQ, MJRS, QZKB, VKTM, TNSU.</p>
        <div className="mt-auto">
          <button type="button" className="btn v" disabled={code.length !== CODE_LENGTH} onClick={() => void join()}>
            Join room
          </button>
        </div>
      </main>
    </div>
  );
}
