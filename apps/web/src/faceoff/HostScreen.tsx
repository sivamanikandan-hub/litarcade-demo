import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { ArrowIcon, BackTopBar, CheckIcon, LineIcon } from "../design-system";
import { ChoiceButtons } from "./ChoiceButtons";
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
        <ul aria-label="Games" className="m-0 flex list-none flex-col gap-1.5 p-0">
          {GAMES_INFO.map((game) => (
            <li key={game.id}>
              <button
                type="button"
                aria-pressed={game.id === gameId}
                onClick={() => setGameId(game.id)}
                className={`lr w-full px-2.5 py-1.75 text-left ${game.id === gameId ? "inset-ring-2 inset-ring-ink" : ""}`}
              >
                <GameBadge gameId={game.id} />
                <span className="grow">{game.name}</span>
                {game.id === gameId && (
                  <span className="s">
                    <CheckIcon size={18} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          <button type="button" className="btn" disabled={gameId === null} onClick={() => setPicking(false)}>
            Next <ArrowIcon />
          </button>
        </div>
      </Page>
    );
  }

  const game = gameInfo(gameId);
  const minutes = (rounds * Number(length)) / 60;
  return (
    <Page title="Room settings" step="STEP 2 OF 2" onBack={() => setPicking(true)}>
      <div className={`flex items-center gap-2.5 rounded-card p-3 shadow-card ${game?.colourClass ?? "bg-card"}`}>
        <GameBadge gameId={gameId} size="large" onWhite />
        <span className="min-w-0 flex-1">
          <b className="block text-title">{game?.name}</b>
          <span className="text-xs font-medium whitespace-nowrap">{game?.tag}</span>
        </span>
        <button type="button" onClick={() => setPicking(true)} className="rounded-full bg-card px-2.5 py-1.5 text-xs font-bold whitespace-nowrap">
          Change
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Stepper label="Players" value={players} min={2} max={10} onChange={setPlayers} detail={`You + ${players - 1} ${players === 2 ? "other" : "others"}`} dots />
        <Stepper label="Rounds" value={rounds} min={1} max={5} onChange={setRounds} detail="A new puzzle each round" />
      </div>
      <SettingCard title="Time per round">
        <ChoiceButtons label="Time per round" options={ROUND_LENGTHS} value={length} onChange={setLength} />
      </SettingCard>
      <SettingCard title="Who can join">
        <ChoiceButtons label="Who can join" options={VISIBILITY} value={visibility} onChange={setVisibility} />
        <span className="mt-2 text-xs text-soft">{visibility === "private" ? "Only people with your link or room code can join." : "Anyone can find this room in Find a game."}</span>
      </SettingCard>
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <div className="flex items-center justify-center gap-2 rounded-r14 bg-cream px-3 py-2.5 text-chip whitespace-nowrap">
          <LineIcon size={16}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </LineIcon>
          <span>
            <b>About {Math.ceil(minutes)} min</b> · {rounds} × {Number(length) / 60} min {rounds === 1 ? "round" : "rounds"} · {players} players
          </span>
        </div>
        {problem && <p className="m-0 text-center text-sm text-kyn-red">Couldn't create the room. Try again.</p>}
        <button type="button" className="btn" onClick={() => void create()}>
          Create room <ArrowIcon />
        </button>
      </div>
    </Page>
  );
}

const VISIBILITY = [
  {
    id: "private",
    label: "Private",
    icon: (
      <LineIcon size={15}>
        <rect height="10" rx="2" width="14" x="5" y="11" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </LineIcon>
    ),
  },
  {
    id: "public",
    label: "Public",
    icon: (
      <LineIcon size={15}>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </LineIcon>
    ),
  },
] as const;

/** A white settings card with a small heading (design V2B). */
export function SettingCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col rounded-card bg-card p-3 shadow-card">
      <span className="text-mini font-bold tracking-t06em text-soft uppercase">{title}</span>
      {children}
    </div>
  );
}

function Page({ title, step, onBack, children }: { title: string; step: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title={title} onBack={onBack} actions={<span className="text-mini font-bold tracking-t06em text-soft">{step}</span>} />
      <main className="bd gap-2.5">{children}</main>
    </div>
  );
}
