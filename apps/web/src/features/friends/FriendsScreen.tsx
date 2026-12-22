import { assetUrl } from "../../lib/assetUrl";
import { Link } from "react-router";
import { ArrowIcon, Button, InitialsAvatar, LinkIcon, LoadingLine, NameWithStreak, ShareIcon, SubScreen } from "../../design-system";
import { shareText } from "../../games/shared/share";
import { useLoad } from "../../lib/useLoad";
import { friendsApi, playerPath, type Friends } from "./friendsApi";

/** Friends (prototype Y6): only through your link. Nobody can search for you or send a request (Jan, 14 Dec 2026). */
export function FriendsScreen() {
  const friends = useLoad(friendsApi.list);
  return (
    <SubScreen title="Friends">
      {friends.state.status !== "ready" ? <LoadingLine failed={friends.state.status === "failed"} what="your friends" /> : <FriendList data={friends.state.data} />}
    </SubScreen>
  );
}

function FriendList({ data }: { data: Friends }) {
  return (
    <>
      <p className="m-0 text-sm">Friends join only through your link. Nobody can search for you or send you a request.</p>
      <Button onClick={() => void shareText(`Play Lit Arcade with me: ${data.inviteLink}`)}>
        <ShareIcon /> Share your link
      </Button>
      <p className="m-0 flex items-center gap-2 rounded-card bg-cream px-3 py-2 text-xs font-semibold">
        <LinkIcon /> 100 to 500 LC when a new player you invite finishes a game · {data.invited} of {data.inviteCap}
      </p>
      <h2 className="m-0 text-title font-extrabold">Your friends · {data.friends.length}</h2>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {data.friends.map((f) => {
          const body = (
            <>
              {f.avatarId === null ? <InitialsAvatar name={f.name} /> : <img src={assetUrl(`looks/avatars/${f.avatarId}.webp`)} alt="" className="size-9 rounded-full object-cover" />}
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="text-sm">{f.streakDays > 0 ? <NameWithStreak name={f.name} streakDays={f.streakDays} /> : f.name}</b>
                <span className="text-xs text-muted">{f.noGamesYet ? "Joined · no games yet" : (f.tagline ?? "")}</span>
              </span>
            </>
          );
          return (
            <li key={f.name}>
              {f.noGamesYet ? (
                <div className="flex items-center gap-2.5 rounded-tab bg-card px-3 py-2 shadow-icon-button">{body}</div>
              ) : (
                <Link to={playerPath(f.name)} className="flex items-center gap-2.5 rounded-tab bg-card px-3 py-2 text-ink no-underline shadow-icon-button">
                  {body}
                  <ArrowIcon size={16} />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
