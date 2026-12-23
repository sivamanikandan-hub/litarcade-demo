import { HOW_TO_PLAY } from "../../games/howToPlay";
import { gameInfo } from "../../games/gameInfo";

/** Help (how a round works) or Rules (the game's steps), from the live board's two pills. */
export function InfoSheet({ open, gameId, onClose }: { open: "help" | "rules" | null; gameId: string; onClose: () => void }) {
  if (open === null) return null;
  const howTo = HOW_TO_PLAY[gameId];
  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-app">
      <button type="button" aria-label="Close" className="dim w-full border-0" onClick={onClose} />
      <div role="dialog" aria-label={open === "help" ? "Help" : "Rules"} className="sheet animate-sheet-up">
        <b className="text-lg">{open === "help" ? "How a round works" : `${gameInfo(gameId)?.name ?? ""} rules`}</b>
        {open === "help" ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            <li>Everyone gets the same puzzle at the same time.</li>
            <li>The rings fill as players get further. They are a guide, not the final places.</li>
            <li>When the clock ends, places go by the game's own result: solved first, then score, then time.</li>
            <li>If you leave, the match carries on without you and you are placed last.</li>
          </ul>
        ) : (
          <>
            <ol className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              {howTo?.steps.map((step) => (
                <li key={step.text} className="lr">
                  <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-sage font-extrabold">{step.mark}</span>
                  {step.text}
                </li>
              ))}
            </ol>
            <p className="s m-0">{howTo?.note}</p>
          </>
        )}
        <button type="button" className="btn" onClick={onClose}>
          Back to the game
        </button>
      </div>
    </div>
  );
}
