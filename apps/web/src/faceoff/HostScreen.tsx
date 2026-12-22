import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { BackTopBar, Button, Segmented } from "../design-system";
import { GAMES_INFO, gameInfo } from "../games/gameInfo";
import { faceOffApi, matchPathFor, type RoundSeconds } from "./faceOffApi";
import { GameBadge } from "./GameBadge";
import { Stepper } from "./Stepper";

export const ROUND_LENGTHS = [
  { id: "60", label: "1 min" },
  { id: "180", label: "3 min" },
  { id: "300", label: "5 min" },
] as const;

/** Host a room: pick a game (prototype V2), then the room settings (V2B). Rooms hold 2 to 10 players, 1 to 5 rounds. */
export function HostScreen() {
  const navigate = useNavigate();
  const [gameId, setGameId] = useState<string | null>(null);
  const [picking, setPicking] = useState(true);
  const [players, setPlayers] = useState(4);
  const [rounds, setRounds] = useState(3);
  const [length, setLength] = useState<"60" | "180" | "300">("180");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [problem, setProblem] = useState(false);

  const create = async () => {
    if (gameId === null) return;
    try {
      const match = await faceOffApi.host({ gameId, rounds, roundSeconds: Number(length) as RoundSeconds, maxPlayers: players, visibility });
      navigate(matchPathFor(match.id), { replace: true });
    } catch {
      setProblem(true);
    }
  };

  if (picking || gameId === null) {
    return (
      <Page title="Pick a game" step="STEP 1 OF 2" onBack={() => navigate("/face-off")}>
        <ul aria-label="Games" className="m-0 grid list-none grid-cols-2 gap-2 p-0">
          {GAMES_INFO.map((game) => (
            <li key={game.id}>
              <button
                type="button"
                aria-pressed={game.id === gameId}
                onClick={() => setGameId(game.id)}
                className={`flex w-full items-center gap-2 rounded-card bg-card p-2.5 text-left shadow-card ${game.id === gameId ? "ring-3 ring-ink" : ""}`}
              >
                <GameBadge gameId={game.id} />
                <span className="flex min-w-0 flex-col">
                  <b className="truncate text-sm">{game.name}</b>
                  <span className="truncate text-xs text-muted">{game.tag}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          <Button disabled={gameId === null} onClick={() => setPicking(false)}>
            Next
          </Button>
        </div>
      </Page>
    );
  }

  const minutes = (rounds * Number(length)) / 60;
  return (
    <Page title="Room settings" step="STEP 2 OF 2" onBack={() => setPicking(true)}>
      <div className="flex items-center gap-2.5 rounded-card bg-card p-2.5 shadow-card">
        <GameBadge gameId={gameId} />
        <span className="flex flex-1 flex-col">
          <b>{gameInfo(gameId)?.name}</b>
          <span className="text-xs text-muted">{gameInfo(gameId)?.tag}</span>
        </span>
        <button type="button" onClick={() => setPicking(true)} className="rounded-full bg-card px-3 py-1.5 text-xs font-bold ring-2 ring-ink">
          Change
        </button>
      </div>
      <Stepper label="Players" value={players} min={2} max={10} onChange={setPlayers} detail={`You + ${players - 1} ${players === 2 ? "other" : "others"}`} />
      <Stepper label="Rounds" value={rounds} min={1} max={5} onChange={setRounds} detail="A new puzzle each round" />
      <h2 className="m-0 text-sm font-bold">Time per round</h2>
      <Segmented label="Time per round" options={ROUND_LENGTHS} value={length} onChange={setLength} />
      <h2 className="m-0 text-sm font-bold">Who can join</h2>
      <Segmented
        label="Who can join"
        options={[
          { id: "private", label: "Private" },
          { id: "public", label: "Public" },
        ]}
        value={visibility}
        onChange={setVisibility}
      />
      <p className="m-0 text-xs text-muted">{visibility === "private" ? "Only people with your link or room code can join." : "Anyone can find this room in Find a game."}</p>
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <p className="m-0 text-center text-xs font-semibold">
          About {Math.ceil(minutes)} min · {rounds} × {Number(length) / 60} min {rounds === 1 ? "round" : "rounds"} · {players} players
        </p>
        {problem && <p className="m-0 text-center text-sm text-kyn-red">Couldn't create the room. Try again.</p>}
        <Button onClick={() => void create()}>Create room</Button>
      </div>
    </Page>
  );
}

function Page({ title, step, onBack, children }: { title: string; step: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title={title} onBack={onBack} actions={<span className="rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">{step}</span>} />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">{children}</main>
    </div>
  );
}
