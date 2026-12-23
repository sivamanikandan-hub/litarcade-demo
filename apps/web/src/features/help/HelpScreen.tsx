import { BACK_TO_KYN_PATH, ButtonLink, SubScreen } from "../../design-system";
import { GAMES_INFO } from "../../games/gameInfo";
import { HOW_TO_PLAY } from "../../games/howToPlay";

/** The rules every player asks about, in one place (top bar ? and Settings → Help). */
const BASICS = [
  { title: "Streak", text: "Play any 3 games a day (IST) to keep your streak. Finished or not, they all count." },
  { title: "Lit Coins", text: "Each daily game pays 10 LC when it ends, or 20 LC if you solve it (nothing for giving up). Your streak adds a bonus every day, plus chests on big days. Game scores never turn into coins. Spend them in the store; moving them to your KYN wallet comes later." },
  { title: "Rank", text: "Today and this week, for everyone and your friends. Ties go to the faster time." },
  { title: "Face-Off", text: "Same puzzle, same time. 2 to 10 players or 1 vs 1. Places only, no Lit Coins." },
  { title: "Friends", text: "Only through your shared link. Nobody can search for you or send a request." },
];

export function HelpScreen() {
  return (
    <SubScreen title="How Lit Arcade works">
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {BASICS.map((b) => (
          <li key={b.title} className="flex flex-col gap-0.5 rounded-tab bg-card px-3 py-2.5 text-sm shadow-icon-button">
            <b>{b.title}</b>
            <span>{b.text}</span>
          </li>
        ))}
      </ul>
      <h2 className="m-0 mt-2 text-title font-extrabold">The 8 games</h2>
      {GAMES_INFO.map((g) => (
        <details key={g.id} className="rounded-tab bg-card px-3 py-2 text-sm shadow-icon-button">
          <summary className="cursor-pointer font-bold">{g.name}</summary>
          <p className="m-0 mt-1">{HOW_TO_PLAY[g.id]?.note}</p>
        </details>
      ))}
      <ButtonLink to={BACK_TO_KYN_PATH} variant="secondary">
        Send feedback in KYN
      </ButtonLink>
    </SubScreen>
  );
}
