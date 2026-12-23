import { LookBackground } from "../../design-system";
import { assetUrl } from "../../lib/assetUrl";

const SIZES = { small: "h-10.5 w-10.5 border-3", medium: "h-12.5 w-12.5 border-3", large: "h-15.5 w-15.5 border-4", huge: "h-32 w-32 border-4" } as const;
const RINGS = ["shadow-podium-pink", "shadow-podium-teal", "shadow-podium-lilac", "shadow-podium-lime", "shadow-podium-amber", "shadow-podium-white"] as const;
export type ArenaRing = (typeof RINGS)[number] | "shadow-podium-pink-big";

/** A ring colour that stays the same for a player (picked from the name). */
export const ringFor = (name: string): ArenaRing => RINGS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % (RINGS.length - 2)] ?? "shadow-podium-pink";

/** Round avatar with a thick ink edge and a coloured ring, as drawn in the duel arena. */
export function ArenaAvatar({ avatarId, size = "medium", ring = "shadow-podium-white" }: { avatarId: string; size?: keyof typeof SIZES; ring?: ArenaRing }) {
  return (
    <span aria-hidden="true" className={`relative box-border inline-block flex-none overflow-hidden rounded-full border-ink align-middle ${SIZES[size]} ${ring}`}>
      <LookBackground id="meadow" />
      <img src={assetUrl(`looks/avatars/${avatarId}.webp`)} alt="" className="absolute inset-0 block size-full object-cover object-bottom" />
    </span>
  );
}
