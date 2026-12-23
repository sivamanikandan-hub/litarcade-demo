import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Button, FlameIcon, IconButton, LoadingLine, LookBackground, SubScreen, SwordsIcon, TrophyIcon } from "../../design-system";
import { assetUrl } from "../../lib/assetUrl";
import { monthYear, ordinal } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { friendsApi, type FriendAction, type PlayerProfile } from "./friendsApi";

/** A player's profile (prototype Y1D) with remove, block or report (Y6C). Only earned badges show (Y1F). */
export function PlayerScreen() {
  const { name = "" } = useParams();
  const profile = useLoad(() => friendsApi.profile(name), name);
  const [menu, setMenu] = useState(false);
  return (
    <SubScreen
      title={name}
      actions={
        profile.state.status === "ready" && profile.state.data.isFriend ? (
          <IconButton label="More" onClick={() => setMenu(true)}>
            <b>•••</b>
          </IconButton>
        ) : undefined
      }
    >
      {profile.state.status !== "ready" ? <LoadingLine failed={profile.state.status === "failed"} what="this profile" /> : <Profile p={profile.state.data} />}
      {menu && <FriendMenu name={name} onClose={() => setMenu(false)} />}
    </SubScreen>
  );
}

function Profile({ p }: { p: PlayerProfile }) {
  const [allBadges, setAllBadges] = useState(false);
  return (
    <>
      <section className="relative flex flex-col items-center overflow-hidden rounded-hero shadow-card">
        <div role="img" aria-label={`${p.name}'s avatar`} className="relative flex h-52 w-full items-end justify-center">
          <LookBackground id="ocean" />
          <img src={assetUrl(`looks/avatars/${p.avatarId}.webp`)} alt="" className="relative size-44 object-cover object-bottom" />
        </div>
        <div className="flex w-full flex-col items-center gap-1 bg-card px-4 py-3">
          <b className="text-heading">{p.name}</b>
          {p.tagline !== null && <span className="rounded-full bg-cream px-2 py-0.5 text-mini font-bold ring-1 ring-ink">{p.tagline}</span>}
          <span className="s">Playing since {monthYear(p.playingSince)}</span>
        </div>
      </section>
      <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
        <span className="flex flex-col items-center rounded-tab bg-card py-2 shadow-icon-button">
          <span className="text-kyn-red">
            <FlameIcon />
          </span>
          <b className="text-title">{p.streakDays}</b>day streak
        </span>
        <span className="flex flex-col items-center rounded-tab bg-card py-2 shadow-icon-button">
          <b className="text-title">{ordinal(p.placeToday)}</b>today
        </span>
        <span className="flex flex-col items-center rounded-tab bg-card py-2 shadow-icon-button">
          <TrophyIcon />
          <b className="text-title">{p.badges.earned.length}</b>badges
        </span>
      </div>
      {p.duelRecord !== null && (
        <p className="m-0 flex justify-between rounded-card bg-card px-3 py-2.5 text-sm shadow-card">
          <span className="flex items-center gap-2">
            <SwordsIcon /> You vs {p.name}
          </span>
          <b>
            {p.duelRecord[0]} – {p.duelRecord[1]}
          </b>
        </p>
      )}
      <section className="flex flex-col gap-1.5 rounded-card bg-card p-3 shadow-card">
        <div className="flex justify-between text-sm">
          <b>
            Badges · {p.badges.earned.length} of {p.badges.total}
          </b>
          <button type="button" onClick={() => setAllBadges((v) => !v)} className="text-xs font-bold underline">
            {allBadges ? "Show fewer" : "See all"}
          </button>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
          {(allBadges ? p.badges.earned : p.badges.earned.slice(0, 6)).map((b) => (
            <li key={b} className="rounded-full bg-mint-pale px-2 py-0.5 text-xs font-bold">
              {b}
            </li>
          ))}
        </ul>
        {allBadges && <p className="m-0 text-xs text-muted">Only earned badges show on a friend's profile. Your own locked badges and progress stay private.</p>}
      </section>
      {p.isFriend && (
        <Link to="/duel" className="btn mt-auto">
          <SwordsIcon /> Challenge to a duel
        </Link>
      )}
    </>
  );
}

const ACTIONS: { action: FriendAction; label: string; line: (name: string) => string }[] = [
  { action: "remove", label: "Remove friend", line: (n) => `You leave each other's Friends boards. ${n} isn't told.` },
  { action: "block", label: "Block", line: (n) => `${n} can't add you again from any link, see your profile or duel you.` },
  { action: "report", label: "Report", line: () => "Send this player to the Lit Arcade team to review." },
];

function FriendMenu({ name, onClose }: { name: string; onClose: () => void }) {
  const navigate = useNavigate();
  const act = async (action: FriendAction) => {
    await friendsApi.act(name, action).catch(() => null);
    navigate("/you/friends", { replace: true });
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-ink/40" onClick={onClose}>
      <div role="dialog" aria-label={name} className="mx-auto flex w-full max-w-app animate-sheet-up flex-col gap-2 rounded-t-sheet bg-card p-4" onClick={(e) => e.stopPropagation()}>
        <b className="text-title">{name}</b>
        {ACTIONS.map(({ action, label, line }) => (
          <button key={action} type="button" onClick={() => void act(action)} className="flex flex-col rounded-tab px-3 py-2 text-left ring-1 ring-line">
            <b className={action === "remove" ? "" : "text-kyn-red"}>{label}</b>
            <span className="text-xs text-muted">{line(name)}</span>
          </button>
        ))}
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
