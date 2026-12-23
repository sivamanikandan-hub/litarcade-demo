import { BotChip, BotNotice } from "./BotChip";
import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowIcon, GameIcon, LineIcon, NameWithStreak, ShareIcon } from "../design-system";
import { shareText } from "../games/shared/share";
import { GAMES_INFO, gameInfo } from "../games/gameInfo";
import { useLoad } from "../lib/useLoad";
import { faceOffApi, matchPathFor, type DuelFriend, type RoundSeconds } from "./faceOffApi";
import { ArcadeChoices } from "./arena/ArcadeChoices";
import { ArenaAvatar, ringFor } from "./arena/ArenaAvatar";
import { ArenaPage, ArenaTag } from "./arena/ArenaPage";
import { useSession } from "../features/session/SessionProvider";
import { ROUND_LENGTHS } from "./HostScreen";

/** "Quick match" = anyone online (no levels: Jan, 14 Dec 2026). In the demo it is always a bot. */
const QUICK_MATCH = "quick";

/** 1 vs 1: choose a friend or quick match (prototype D1), then duel settings (D2). Friends come only from shared links. */
export function DuelScreen() {
  const navigate = useNavigate();
  const friends = useLoad(faceOffApi.duelFriends);
  const { session } = useSession();
  const me = session.status === "signed_in" ? session.profile.look : null;
  const [opponent, setOpponent] = useState<string | null>(null);
  const [gameId, setGameId] = useState("stackd");
  const [bestOf, setBestOf] = useState<"1" | "3" | "5">("3");
  const [length, setLength] = useState<"60" | "180" | "300">("180");

  const send = async () => {
    const match = await faceOffApi.challenge({
      gameId,
      bestOf: Number(bestOf) as 1 | 3 | 5,
      roundSeconds: Number(length) as RoundSeconds,
      opponent: opponent === QUICK_MATCH ? null : opponent,
    });
    navigate(matchPathFor(match.id), { replace: true });
  };

  if (opponent === null) {
    return (
      <ArenaPage title="1 vs 1" onBack={() => navigate("/face-off")}>
        <button type="button" onClick={() => setOpponent(QUICK_MATCH)} className="ac flex items-center gap-2.5 bg-amber px-3 py-2.5 text-left text-ink">
          <span className="flex">
            <ArenaAvatar avatarId="m4" size="small" />
            <span className="-ml-3">
              <ArenaAvatar avatarId="f6" size="small" />
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-lg italic">Quick match</b>
            <span className="text-xs font-semibold">Play a bot now (demo)</span>
          </span>
          <ArrowIcon size={20} />
        </button>
        <ArenaTag>CHALLENGE A FRIEND</ArenaTag>
        {friends.state.status === "ready" && (
          <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
            {friends.state.data.friends.map((friend) => (
              <FriendCard key={friend.name} friend={friend} onChallenge={() => setOpponent(friend.name)} />
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <button type="button" className="ab bg-card text-ink" onClick={() => void shareText("Duel me on Lit Arcade. Open this link in the KYN app to accept.")}>
            <ShareIcon /> Share a challenge link
          </button>
          <BotNotice />
        </div>
      </ArenaPage>
    );
  }

  const rounds = Number(bestOf);
  const game = gameInfo(gameId);
  const rival = friends.state.status === "ready" ? friends.state.data.friends.find((f) => f.name === opponent) : undefined;
  return (
    <ArenaPage title="Duel settings" onBack={() => setOpponent(null)}>
      <div className="flex items-end justify-center gap-1.5 pt-0.5" aria-label={`You vs ${opponent === QUICK_MATCH ? "a bot" : opponent}`}>
        <ArenaAvatar avatarId={me?.avatarId ?? "f2"} size="large" ring="shadow-podium-amber" />
        <span className="relative grid h-12.5 w-12.5 flex-none place-items-center">
          <StarBurst />
          <b className="ah relative text-lg">VS</b>
        </span>
        <ArenaAvatar avatarId={rival?.avatarId ?? "m4"} size="large" ring="shadow-podium-pink" />
      </div>
      <label className={`ac flex items-center gap-2.5 px-3 py-2.5 ${game?.colourClass ?? "bg-card"}`}>
        <span className="grid h-10.5 w-10.5 flex-none place-items-center rounded-xl border-2 border-ink bg-card">
          <GameIcon gameId={gameId} size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-title">{game?.name}</b>
          <span className="text-xs font-semibold">{game?.tag}</span>
        </span>
        {/* A real select over the "Change" chip: the phone's own picker lists the 8 games. */}
        <span className="relative flex h-8 items-center rounded-r10 border-2 border-ink bg-card px-3 text-chip font-extrabold">
          Change
          <select aria-label="Game" value={gameId} onChange={(e) => setGameId(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0">
            {GAMES_INFO.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </span>
      </label>
      <div className="ac flex flex-col gap-2 px-3 py-2.5">
        <ArenaTag>MATCH LENGTH</ArenaTag>
        <ArcadeChoices
          label="Match length"
          options={[
            { id: "1", label: "Best of 1" },
            { id: "3", label: "Best of 3" },
            { id: "5", label: "Best of 5" },
          ]}
          value={bestOf}
          onChange={setBestOf}
        />
        <span className="text-xs text-muted">{rounds === 1 ? "One round decides the duel." : `First to win ${Math.floor(rounds / 2) + 1} rounds wins the duel.`}</span>
      </div>
      <div className="ac flex flex-col gap-2 px-3 py-2.5">
        <ArenaTag>TIME PER ROUND</ArenaTag>
        <ArcadeChoices label="Time per round" options={ROUND_LENGTHS} value={length} onChange={setLength} />
      </div>
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <span className="flex items-center gap-1.5 self-center rounded-full border-2 border-ink bg-card px-3 py-0.75 text-xs font-bold">
          <LineIcon size={14}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </LineIcon>
          Up to {(rounds * Number(length)) / 60} min · {rounds} {rounds === 1 ? "round" : "rounds"} of {Number(length) / 60} min
        </span>
        <button type="button" className="ab bg-amber text-ink" onClick={() => void send()}>
          {opponent === QUICK_MATCH ? "Find an opponent" : "Send challenge"} <ArrowIcon />
        </button>
      </div>
    </ArenaPage>
  );
}

function FriendCard({ friend, onChallenge }: { friend: DuelFriend; onChallenge: () => void }) {
  return (
    <li className="ac relative flex flex-col items-center gap-1 px-2 pt-2.5 pb-2.5">
      <span className="absolute top-2 left-2 rounded-md bg-sage px-1.5 py-0.25 text-tiny font-extrabold">
        {friend.record === null ? "New" : `${friend.record[0]} – ${friend.record[1]}`}
      </span>
      <ArenaAvatar avatarId={friend.avatarId} ring={ringFor(friend.name)} />
      <b className="flex items-center gap-1 text-sm whitespace-nowrap">
        <NameWithStreak name={friend.name} streakDays={friend.streakDays} /> {friend.isBot && <BotChip />}
      </b>
      <span className="flex items-center gap-1.25 text-size-10-5 whitespace-nowrap text-muted">
        <span className={`h-2.25 w-2.25 flex-none rounded-full border-2 border-ink ${friend.online ? "bg-live-green" : "bg-ash"}`} />
        {friend.online ? "Online" : "Last seen recently"}
      </span>
      <button type="button" onClick={onChallenge} className="ab mt-1 h-8.5 w-full rounded-r11 bg-amber text-chip text-ink shadow-drop-3">
        Challenge
      </button>
    </li>
  );
}

/** The amber 16-point star behind "VS". */
function StarBurst() {
  const points = Array.from({ length: 24 }, (_, i) => {
    const angle = (i * Math.PI) / 12 - Math.PI / 2;
    const r = i % 2 === 0 ? 48 : 35;
    return `${(50 + r * Math.cos(angle)).toFixed(1)},${(50 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg aria-hidden="true" className="absolute inset-0 overflow-visible" viewBox="0 0 100 100">
      <polygon points={points} className="fill-amber stroke-ink" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  );
}
