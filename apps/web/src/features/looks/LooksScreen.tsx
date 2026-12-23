import { assetUrl } from "../../lib/assetUrl";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { BackTopBar, Card, CoinIcon, ConfirmDialog, LookBackground, PlayerAvatar } from "../../design-system";
import { useSession } from "../session/SessionProvider";
import { StoreRefusedError, storeApi, type StoreLook, type StoreView } from "./storeApi";

/** Full-screen look and store page, opened from the You tab. */
export const LOOKS_PATH = "/you/looks";

const formatCoins = (amount: number) => amount.toLocaleString("en-IN");
const MESSAGES = {
  not_enough_coins: "Not enough Lit Coins yet",
  already_owned: "You already have that",
  not_for_sale: "That one is free",
  not_owned: "Get that look first",
  try_again: "Couldn't do that. Try again",
} as const;

/**
 * Looks and the Lit Coin store (Jan, 14 Dec 2026: the store opens at launch). Pick an avatar,
 * a podium pose and a background; buy locked ones with Lit Coins or unlock them with your streak.
 */
export function LooksScreen() {
  const { session } = useSession();
  return session.status === "signed_in" ? (
    <Store />
  ) : (
    <StorePage balance={null}>
      <p className="text-muted">Loading…</p>
    </StorePage>
  );
}

/** Top bar as in the design (Y9): back, "Lit Coin store", your balance, close. */
function StorePage({ balance, children }: { balance: number | null; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar
        title="Lit Coin store"
        onBack={() => void navigate("/you")}
        actions={
          balance !== null && (
            <span className="inline-flex items-center gap-1.25 rounded-full bg-cream px-2.75 py-1.5 text-size-13-5 font-extrabold whitespace-nowrap inset-ring-1_5 inset-ring-ink">
              <CoinIcon /> {formatCoins(balance)}
              <span className="sr-only">Lit Coins</span>
            </span>
          )
        }
      />
      <main className="bd gap-2.5">{children}</main>
    </div>
  );
}

type Tab = "pose" | "avatar" | "background";
const TABS: readonly { id: Tab; label: string; line: string }[] = [
  { id: "pose", label: "Poses", line: "Your pose is how you stand on every podium: results, Rank and your share card." },
  { id: "avatar", label: "Avatars", line: "Your avatar shows next to your name everywhere." },
  { id: "background", label: "Backgrounds", line: "The scene behind your avatar and on your podium." },
];

function Store() {
  const { showLook } = useSession();
  const [store, setStore] = useState<StoreView | "failed" | null>(null);
  const [message, setMessage] = useState<keyof typeof MESSAGES | null>(null);
  const [buying, setBuying] = useState<StoreLook | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("pose");

  useEffect(() => {
    let active = true;
    storeApi.get().then(
      (view) => active && setStore(view),
      () => active && setStore("failed"),
    );
    return () => {
      active = false;
    };
  }, []);

  if (store === null) return <StorePage balance={null}><p className="text-muted">Loading…</p></StorePage>;
  if (store === "failed") return <StorePage balance={null}><Card><p className="m-0">We couldn't load the store.</p></Card></StorePage>;

  const run = async (call: () => Promise<StoreView>) => {
    setBusy(true);
    setMessage(null);
    try {
      const view = await call();
      setStore(view);
      showLook(view.current);
    } catch (error) {
      setMessage(error instanceof StoreRefusedError ? error.reason : "try_again");
    } finally {
      setBusy(false);
    }
  };

  const { current } = store;
  const wear = (look: StoreLook) => {
    const next =
      look.kind === "avatar"
        ? { ...current, avatarId: look.id, poseId: null }
        : look.kind === "pose"
          ? { ...current, avatarId: look.avatarId ?? current.avatarId, poseId: look.id }
          : { ...current, backgroundId: look.id };
    void run(() => storeApi.choose(next));
  };
  const ownedIds = new Set(store.looks.filter((look) => look.owned).map((look) => look.id));
  // A pose belongs to one avatar, so only poses for avatars the player has are shown.
  const section = (kind: StoreLook["kind"]) =>
    store.looks.filter((look) => look.kind === kind && (look.avatarId === undefined || ownedIds.has(look.avatarId)));
  const isWorn = (look: StoreLook) => look.id === current.avatarId || look.id === current.poseId || look.id === current.backgroundId;

  const shown = TABS.find((t) => t.id === tab) ?? { label: "", line: "" };
  return (
    <StorePage balance={store.balance}>
      <div className="seg" role="tablist" aria-label="Store">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} className="contents" onClick={() => setTab(t.id)}>
            <span className={t.id === tab ? "on" : ""}>{t.label}</span>
          </button>
        ))}
      </div>
      <p className="s m-0">{shown.line}</p>
      <p className="m-0 min-h-5 text-center text-sm font-semibold" aria-live="polite">
        {message === null ? "" : MESSAGES[message]}
      </p>
      <ul aria-label={shown.label} className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
        {section(tab).map((look) => (
          <LookCard key={look.id} look={look} current={current} worn={isWorn(look)} busy={busy} onWear={() => wear(look)} onBuy={() => setBuying(look)} />
        ))}
      </ul>
      <ConfirmDialog
        open={buying !== null}
        title={buying === null ? "" : `Buy ${buying.name} for ${formatCoins(buying.price ?? 0)} LC? Purchases are final.`}
        confirmLabel="Buy"
        cancelLabel="Keep coins"
        onConfirm={() => {
          const look = buying;
          setBuying(null);
          if (look !== null) void run(() => storeApi.buy(look.id));
        }}
        onCancel={() => setBuying(null)}
      />
    </StorePage>
  );
}

/** One look on a sunburst card (design Y9): amber when you own it, grey when you don't yet. */
function LookCard({ look, current, worn, busy, onWear, onBuy }: { look: StoreLook; current: StoreView["current"]; worn: boolean; busy: boolean; onWear: () => void; onBuy: () => void }) {
  return (
    <li className={`flex min-w-0 flex-col gap-1.5 rounded-r18 bg-card p-2 ${worn ? "shadow-arcade-4" : "shadow-row"}`}>
      <div className={`relative flex h-37.5 items-end justify-center overflow-hidden rounded-xl ${look.owned ? "bg-burst-amber" : "bg-burst-grey"}`}>
        {look.kind === "pose" && (
          <>
            <span className="absolute inset-x-1/5 bottom-0 h-4 rounded-t-lg bg-card ring-2 ring-ink" />
            <img src={assetUrl(`looks/poses/${look.id}.webp`)} alt={look.name} className="relative mb-2.5 block h-33.5 w-auto" />
          </>
        )}
        {look.kind === "avatar" && (
          <span className="mb-4">
            <PlayerAvatar avatarId={look.id} backgroundId={current.backgroundId} label={look.name} />
          </span>
        )}
        {look.kind === "background" && (
          <span role="img" aria-label={look.name} className="absolute inset-2 overflow-hidden rounded-lg">
            <LookBackground id={look.id} />
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-1.5 px-0.5">
        <b className="truncate text-chip">{look.name}</b>
        {worn ? (
          <span className="rounded-full bg-ink px-2.25 py-0.75 text-size-10-5 font-extrabold text-card">{look.kind === "pose" ? "Wearing" : "In use"}</span>
        ) : look.owned ? (
          <span className="text-mini font-bold text-green-deep">Owned</span>
        ) : look.price !== null ? (
          <span className="inline-flex items-center gap-1 text-label font-extrabold whitespace-nowrap">
            <CoinIcon size={14} /> {formatCoins(look.price)}
          </span>
        ) : null}
      </div>
      {!worn && look.owned && (
        <button type="button" disabled={busy} onClick={onWear} className="btn sm">
          Use {look.kind}
        </button>
      )}
      {!look.owned && look.streakDays !== null && <span className="s text-center">Free at a {look.streakDays}-day streak</span>}
      {!look.owned && look.price !== null && (
        <button type="button" disabled={busy} onClick={onBuy} className="btn y sm">
          Buy for {formatCoins(look.price)} LC
        </button>
      )}
    </li>
  );
}
