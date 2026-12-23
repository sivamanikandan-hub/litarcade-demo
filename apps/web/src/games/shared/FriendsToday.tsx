import { initialsOf } from "../../design-system";
import { ordinal } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { getPodium } from "./resultApi";

const TINTS = ["bg-game-acrossdown", "bg-mint", "bg-gold-light", "bg-game-sudoku", "bg-game-one-by-one"] as const;

/**
 * "Friends today" under a game's top bar (design S2): up to five friends' places in this game
 * today, with you among them. Before you finish, you sit after everyone who has finished.
 */
export function FriendsToday({ gameId, colourClass }: { gameId: string; colourClass: string }) {
  const podium = useLoad(() => getPodium(gameId, "friends"), gameId);
  if (podium.state.status !== "ready") return <div className={`mx-4 h-14 rounded-r18 ${colourClass}`} />;
  const board = podium.state.data.board;
  const others = board.filter((row) => !row.isMe);
  const me = board.find((row) => row.isMe);
  const myIndex = me === undefined ? Math.min(2, others.length) : Math.min(board.indexOf(me), 4);
  const shown = [...others.slice(0, myIndex), { place: me?.place ?? 0, name: "You", avatarId: "", isMe: true }, ...others.slice(myIndex)].slice(0, 5);
  return (
    <section aria-label="Friends today" className={`mx-4 my-0 flex items-center gap-1.5 rounded-r18 px-2.5 py-2 ${colourClass}`}>
      <span className="w-13.5 text-tiny leading-x1-2 font-bold tracking-t06em">FRIENDS TODAY</span>
      {shown.map((row, i) => (
        <span key={row.name} className="flex w-11 flex-col items-center gap-0.5">
          <span className={`av h-7 w-7 text-mini ${row.isMe ? "bg-ink text-card" : TINTS[i % TINTS.length]}`}>{row.isMe ? "Y" : initialsOf(row.name)}</span>
          <span className="text-tiny font-bold">{row.isMe ? "you" : ordinal(row.place)}</span>
        </span>
      ))}
    </section>
  );
}
