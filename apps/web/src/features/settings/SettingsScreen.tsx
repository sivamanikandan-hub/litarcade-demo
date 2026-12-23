import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowIcon, BACK_TO_KYN_PATH, Button, ListRow, LoadingLine, MailIcon, SubScreen } from "../../design-system";
import { useLoad } from "../../lib/useLoad";
import { DELETE_DATA_PATH, settingsApi, type SettingKey, type Settings } from "./settingsApi";
import { setSoundOn } from "../../lib/feedback/feedback";

/** Settings (prototype Y7). Name, username and photo belong to KYN, so they're edited there. */
export function SettingsScreen() {
  const settings = useLoad(settingsApi.get);
  return (
    <SubScreen title="Settings">
      {settings.state.status !== "ready" ? <LoadingLine failed={settings.state.status === "failed"} what="your settings" /> : <SettingsList s={settings.state.data} onChange={settings.replace} />}
    </SubScreen>
  );
}

function SettingsList({ s, onChange }: { s: Settings; onChange: (s: Settings) => void }) {
  const flip = async (key: SettingKey) => {
    const next = await settingsApi.set({ [key]: !s[key] }).catch(() => null);
    if (next === null) return;
    setSoundOn(next.sound);
    onChange(next);
  };
  return (
    <>
      <Heading>PROFILE</Heading>
      <ListRow label="Display name" detail={s.displayName} />
      <ListRow to={BACK_TO_KYN_PATH} label="Name, username, photo" end={<span className="text-xs font-bold">Edit in KYN</span>} />
      <ListRow to="/you" icon={<MailIcon />} label="Email" end={<span className="text-xs">{s.emailAdded ? "Added" : "Add to earn 200 LC"}</span>} />
      <Heading>REMINDERS</Heading>
      <Toggle label="Streak reminder" detail="7 PM if you haven't played 3 games" on={s.streakReminder} onFlip={() => void flip("streakReminder")} />
      <Toggle label="WhatsApp reminders" on={s.whatsappReminders} onFlip={() => void flip("whatsappReminders")} />
      <Toggle label="Sound" on={s.sound} onFlip={() => void flip("sound")} />
      <Heading>ACCOUNT</Heading>
      <ListRow to="/help" label="Help and feedback" end={<ArrowIcon />} />
      <ListRow to={DELETE_DATA_PATH} label={<span className="text-kyn-red">Delete Lit Arcade data</span>} end={<ArrowIcon />} />
    </>
  );
}

const Heading = ({ children }: { children: string }) => <h2 className="m-0 mt-2 text-mini font-bold tracking-widest text-muted">{children}</h2>;

function Toggle({ label, detail, on, onFlip }: { label: string; detail?: string; on: boolean; onFlip: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onFlip} className="flex min-h-12 items-center gap-2.5 rounded-tab bg-card px-3 py-2 text-left text-sm font-semibold shadow-icon-button">
      <span className="flex flex-1 flex-col">
        {label}
        {detail !== undefined && <span className="text-xs font-medium text-muted">{detail}</span>}
      </span>
      <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-(--motion-quiet) ${on ? "justify-end bg-green-deep" : "justify-start bg-line"}`}>
        <span className="size-5 rounded-full bg-card shadow-icon-button" />
      </span>
    </button>
  );
}

/**
 * Delete Lit Arcade data (prototype Y8). Removes streak, coins, looks, badges and friends here;
 * the KYN account stays. Final, so the player types DELETE first.
 */
export function DeleteDataScreen() {
  const navigate = useNavigate();
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState(false);
  const remove = async () => {
    const done = await settingsApi.deleteData().catch(() => null);
    if (done === null) setProblem(true);
    else navigate("/", { replace: true });
  };
  return (
    <SubScreen title="Delete Lit Arcade data">
      <p className="m-0 text-sm">This removes your streak, Lit Coins, looks, badges, friends and game history from Lit Arcade. Your KYN account stays. Within 15 minutes you are off every board.</p>
      <p className="m-0 rounded-card bg-cream px-3 py-2.5 text-sm font-semibold">This can't be undone. Lit Coins you haven't moved to your KYN wallet are lost.</p>
      <label className="flex flex-col gap-1 text-sm font-bold">
        Type DELETE to confirm
        <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="rounded-tab bg-card px-3 py-2.5 ring-2 ring-ink" />
      </label>
      {problem && <p className="m-0 text-sm text-kyn-red">Couldn't delete. Try again.</p>}
      <div className="mt-auto flex flex-col gap-2">
        <Button disabled={typed !== "DELETE"} onClick={() => void remove()}>
          Delete my Lit Arcade data
        </Button>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Keep my data
        </Button>
      </div>
    </SubScreen>
  );
}
