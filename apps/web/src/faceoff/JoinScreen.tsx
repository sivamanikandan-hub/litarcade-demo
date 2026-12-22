import { useState } from "react";
import { useNavigate } from "react-router";
import { BackTopBar, Button } from "../design-system";
import { faceOffApi, matchPathFor } from "./faceOffApi";

/** Join with a code (prototype V3): the host's 4-letter room code. */
export function JoinScreen() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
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
      <main className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">
        <p className="m-0 text-sm">Ask the host for the 4-letter room code.</p>
        <label className="flex flex-col gap-1 text-sm font-bold">
          Room code
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase());
              setProblem(null);
            }}
            autoCapitalize="characters"
            autoComplete="off"
            inputMode="text"
            className="rounded-card bg-card px-4 py-3 text-center text-hero font-extrabold tracking-widest uppercase ring-2 ring-ink"
          />
        </label>
        {problem !== null && <p className="m-0 text-sm text-kyn-red">{problem}</p>}
        <p className="m-0 text-xs text-muted">Sample codes in this demo: BLZQ, MJRS, QZKB, VKTM, TNSU.</p>
        <div className="mt-auto">
          <Button disabled={code.length !== 4} onClick={() => void join()}>
            Join room
          </Button>
        </div>
      </main>
    </div>
  );
}
