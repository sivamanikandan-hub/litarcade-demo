import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowIcon, Button, ChartIcon, CoinIcon, FlameIcon, IconLink, ListRow, MailIcon, NameWithStreak, PeopleIcon, PlayerAvatar, SettingsIcon, SparkIcon, StarIcon, SwordsIcon, TabScreen, TrophyIcon } from "../../design-system";
import { formatNumber, monthYear } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { LOOKS_PATH } from "../looks/LooksScreen";
import { useSession } from "../session/SessionProvider";
import { youApi, type YouData } from "./youApi";

/**
 * You tab (prototype Y1): profile card with avatar and tagline, three stat tiles, the email
 * offer (200 LC once, Jan 9 Dec), then the store, milestones, friends and history.
 */
export function YouScreen() {
  const { retry } = useSession();
  const you = useLoad(youApi.get);
  return (
    <TabScreen
      title="You"
      actions={
        <IconLink label="Settings" to="/you/settings">
          <SettingsIcon />
        </IconLink>
      }
    >
      {you.state.status === "loading" && <p className="text-muted">Loading…</p>}
      {you.state.status === "failed" && (
        <div className="flex flex-col gap-2">
          <p className="m-0">We couldn't load your profile.</p>
          <Button onClick={() => { retry(); you.reload(); }}>Try again</Button>
        </div>
      )}
      {you.state.status === "ready" && <Profile you={you.state.data} onEmailAdded={you.replace} />}
    </TabScreen>
  );
}

function Profile({ you, onEmailAdded }: { you: YouData; onEmailAdded: (you: YouData) => void }) {
  return (
    <>
      <section className="flex items-center gap-3 rounded-card bg-card p-3.5 shadow-card">
        <Link to={LOOKS_PATH} aria-label="Change look" className="relative">
          <PlayerAvatar avatarId={you.look.avatarId} backgroundId={you.look.backgroundId} label="Your avatar" />
          <span aria-hidden="true" className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-ink text-mini text-card">✎</span>
        </Link>
        <div className="flex min-w-0 flex-col gap-0.5">
          <b className="truncate text-title">
            <NameWithStreak name={you.name} streakDays={you.streakDays} />
          </b>
          {you.tagline !== null && (
            <Link to="/you/badges/tagline" className="flex w-fit items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-mini font-bold text-ink no-underline ring-1 ring-ink">
              <TrophyIcon /> {you.tagline}
            </Link>
          )}
          <span className="truncate text-xs text-muted">{you.kynHandle} on KYN</span>
          <span className="text-xs text-muted">Playing since {monthYear(you.playingSince)}</span>
        </div>
      </section>
      <div className="grid grid-cols-3 gap-2">
        <StatTile to="/you/coins" tone="bg-amber" icon={<CoinIcon />} value={formatNumber(you.coins)} label="Lit Coins" />
        <StatTile to="/streak" tone="bg-game-acrossdown" icon={<FlameIcon />} value={String(you.streakDays)} label="Streak" />
        <StatTile to="/you/badges" tone="bg-mint" icon={<TrophyIcon />} value={String(you.badges)} label="Badges" />
      </div>
      {!you.emailAdded && <EmailOffer onAdded={onEmailAdded} />}
      <ListRow to={LOOKS_PATH} icon={<SparkIcon />} label="Lit Coin store" end={<span className="text-xs text-muted">New poses</span>} />
      <ListRow to="/you/milestones" icon={<StarIcon />} label="Milestones" end={<span className="text-xs text-muted">{you.milestones.done} of {you.milestones.total}</span>} />
      <ListRow to="/you/friends" icon={<PeopleIcon />} label="Friends" end={<span className="text-xs text-muted">{you.friends}</span>} />
      <ListRow to="/demo" icon={<SparkIcon />} label="Demo: every screen" detail="Sign-in, guests, invites and KYN hand-offs" end={<ArrowIcon />} />
      <ListRow to="/you/stats" icon={<ChartIcon />} label="Game stats" end={<ArrowIcon />} />
      <ListRow to="/you/face-off-history" icon={<SwordsIcon />} label="Face-Off history" end={<ArrowIcon />} />
    </>
  );
}

function StatTile({ to, tone, icon, value, label }: { to: string; tone: string; icon: ReactNode; value: string; label: string }) {
  return (
    <Link to={to} className={`flex flex-col gap-0.5 rounded-card px-3 py-2.5 text-ink no-underline shadow-card ${tone}`}>
      {icon}
      <b className="text-heading leading-tight">{value}</b>
      <span className="text-xs">{label}</span>
    </Link>
  );
}

function EmailOffer({ onAdded }: { onAdded: (you: YouData) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-card bg-card px-3 py-3 ring-2 ring-amber">
      <MailIcon />
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-lead">Add your email</b>
        <span className="text-xs text-muted">Earn 200 LC, one time</span>
      </span>
      <button type="button" onClick={() => void youApi.addEmail().then(onAdded, () => undefined)} className="min-h-11 rounded-tab bg-amber px-4 font-bold">
        Add
      </button>
    </div>
  );
}
