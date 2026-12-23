import type { ReactNode } from "react";
import { CrownIcon, FlameIcon, PeopleIcon, SparkIcon, StarIcon, SwordsIcon, TrophyIcon } from "../../design-system";

/** Colour and icon for each badge group, so badges of a kind look alike (design Y3, Y3B). */
const LOOK_BY_GROUP: Record<string, { colour: string; icon: ReactNode }> = {
  streak: { colour: "bg-game-acrossdown", icon: <FlameIcon size={16} /> },
  games: { colour: "bg-game-sudoku", icon: <StarIcon /> },
  all_rounder: { colour: "bg-game-vowel-hunt", icon: <SparkIcon /> },
  face_off: { colour: "bg-game-stackd", icon: <SwordsIcon /> },
  duels: { colour: "bg-game-stackd", icon: <SwordsIcon /> },
  friends: { colour: "bg-lilac", icon: <PeopleIcon /> },
  rank: { colour: "bg-amber", icon: <CrownIcon size={16} /> },
  special: { colour: "bg-amber", icon: <TrophyIcon /> },
};

/** A badge's sticker: a tilted coloured square with the group's icon. Locked badges are grey. */
export function BadgeMark({ group, locked = false }: { group: string; locked?: boolean }) {
  const look = LOOK_BY_GROUP[group] ?? { colour: "bg-amber", icon: <TrophyIcon /> };
  return (
    <span aria-hidden="true" className={`relative grid size-9.5 flex-none place-items-center ${locked ? "text-soft" : "text-ink"}`}>
      <span className={`absolute size-7 rotate-45 rounded-lg ${locked ? "bg-key shadow-sticker-off" : `${look.colour} shadow-sticker`}`} />
      <span className="relative grid place-items-center">{look.icon}</span>
    </span>
  );
}
