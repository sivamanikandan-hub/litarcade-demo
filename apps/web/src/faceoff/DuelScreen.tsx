import { BotChip, BotNotice } from "./BotChip";
import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowIcon, BackTopBar, Button, PlayerAvatar, Segmented, ShareIcon } from "../design-system";
import { shareText } from "../games/shared/share";
import { GAMES_INFO, gameInfo } from "../games/gameInfo";
import { useLoad } from "../lib/useLoad";
import { faceOffApi, matchPathFor, type DuelFriend, type RoundSeconds } from "./faceOffApi";
import { GameBadge } from "./GameBadge";
import { ROUND_LENGTHS } from "./HostScreen";

/** "Quick match" = anyone online (no levels: Jan, 14 Dec 2026). In the demo it is always a bot. */
const QUICK_MATCH = "quick";

/** 1 vs 1: choose a friend or quick match (prototype D1), then duel settings (D2). Friends come only from shared links. */
export function DuelScreen() {
  const navigate = useNavigate();
  const friends = useLoad(faceOffApi.duelFriends);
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
      <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
        <BackTopBar title="1 vs 1" onBack={() => navigate("/face-off")} />
        <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">
          <BotNotice />
          <button type="button" onClick={() => setOpponent(QUICK_MATCH)} className="flex items-center gap-3 rounded-card bg-amber px-3 py-3 text-left shadow-card ring-2 ring-ink">
            <span className="flex flex-1 flex-col">
              <b className="text-title">Quick match</b>
              <span className="text-xs">Play a bot now (demo)</span>
            </span>
            <ArrowIcon />
          </button>
          <h2 className="m-0 w-fit rounded-full bg-ink px-2.5 py-1 text-mini font-bold text-card">CHALLENGE A FRIEND</h2>
          {friends.state.status === "ready" && (
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
              {friends.state.data.friends.map((friend) => (
                <FriendCard key={friend.name} friend={friend} onChallenge={() => setOpponent(friend.name)} />
              ))}
            </ul>
          )}
          <div className="mt-auto pt-3">
            <Button variant="secondary" onClick={() => void shareText("Duel me on Lit Arcade. Open this link in the KYN app to accept.")}>
              <ShareIcon /> Share a challenge link
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const rounds = Number(bestOf);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Duel settings" onBack={() => setOpponent(null)} />
      <main className="flex flex-1 flex-col gap-2.5 px-4 pt-3 pb-4">
        <p className="m-0 text-center text-sm font-bold">You vs {opponent === QUICK_MATCH ? "a bot" : opponent}</p>
        <label className="flex items-center gap-2.5 rounded-card bg-card p-2.5 shadow-card">
          <GameBadge gameId={gameId} />
          <span className="flex flex-1 flex-col">
            <b>{gameInfo(gameId)?.name}</b>
            <span className="text-xs text-muted">{gameInfo(gameId)?.tag}</span>
          </span>
          <select aria-label="Game" value={gameId} onChange={(e) => setGameId(e.target.value)} className="rounded-full bg-card px-2 py-1.5 text-xs font-bold ring-2 ring-ink">
            {GAMES_INFO.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <h2 className="m-0 text-sm font-bold">Match length</h2>
        <Segmented
          label="Match length"
          options={[
            { id: "1", label: "Best of 1" },
            { id: "3", label: "Best of 3" },
            { id: "5", label: "Best of 5" },
          ]}
          value={bestOf}
          onChange={setBestOf}
        />
        <p className="m-0 text-xs text-muted">{rounds === 1 ? "One round decides the duel." : `First to win ${Math.floor(rounds / 2) + 1} rounds wins the duel.`}</p>
        <h2 className="m-0 text-sm font-bold">Time per round</h2>
        <Segmented label="Time per round" options={ROUND_LENGTHS} value={length} onChange={setLength} />
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <p className="m-0 text-center text-xs font-semibold">
            Up to {(rounds * Number(length)) / 60} min · {rounds} {rounds === 1 ? "round" : "rounds"} of {Number(length) / 60} min
          </p>
          <Button onClick={() => void send()}>
            {opponent === QUICK_MATCH ? "Find an opponent" : "Send challenge"} <ArrowIcon />
          </Button>
        </div>
      </main>
    </div>
  );
}

function FriendCard({ friend, onChallenge }: { friend: DuelFriend; onChallenge: () => void }) {
  return (
    <li className="flex flex-col items-center gap-1 rounded-card bg-card p-2.5 shadow-card ring-2 ring-ink">
      <span className="self-start text-mini font-bold">{friend.record === null ? "New" : `${friend.record[0]} – ${friend.record[1]}`}</span>
      <PlayerAvatar avatarId={friend.avatarId} backgroundId="meadow" label="" />
      <b className="flex items-center gap-1 text-sm">
        {friend.name} {friend.isBot && <BotChip />}
      </b>
      <span className="text-mini text-muted">{friend.online ? "Online" : "Last seen recently"}</span>
      <button type="button" onClick={onChallenge} className="mt-1 w-full rounded-tab bg-amber py-1.5 text-sm font-bold ring-2 ring-ink">
        Challenge
      </button>
    </li>
  );
}
