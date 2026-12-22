import { assetUrl } from "../../lib/assetUrl";
import { LookBackground } from "./LookBackground";

const SIZES = { small: "size-10", medium: "size-20", large: "size-36" } as const;

/** A player's avatar on their chosen background scene. Art: apps/web/public/looks/. */
export function PlayerAvatar({ avatarId, backgroundId, size = "medium", label }: { avatarId: string; backgroundId: string; size?: keyof typeof SIZES; label: string }) {
  return (
    <span role="img" aria-label={label} className={`relative inline-block shrink-0 overflow-hidden rounded-full shadow-card ${SIZES[size]}`}>
      <LookBackground id={backgroundId} />
      <img src={assetUrl(`looks/avatars/${avatarId}.webp`)} alt="" className="absolute inset-0 size-full object-cover" />
    </span>
  );
}

/** A full-body podium pose on its background (store preview, podiums). */
export function PlayerPose({ poseId, backgroundId, label }: { poseId: string; backgroundId: string; label: string }) {
  return (
    <span role="img" aria-label={label} className="relative flex h-48 w-full items-end justify-center overflow-hidden rounded-card shadow-card">
      <LookBackground id={backgroundId} />
      <img src={assetUrl(`looks/poses/${poseId}.webp`)} alt="" className="relative h-44 object-contain" />
    </span>
  );
}
