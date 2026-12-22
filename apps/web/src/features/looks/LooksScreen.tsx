import { assetUrl } from "../../lib/assetUrl";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { BackTopBar, Card, ConfirmDialog, LookBackground, PlayerAvatar, PlayerPose } from "../../design-system";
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
  const navigate = useNavigate();
  const { session } = useSession();
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Your look" onBack={() => navigate("/you")} />
      <main className="flex flex-1 flex-col gap-3 px-4 pt-3 pb-4">{session.status === "signed_in" ? <Store /> : <p className="text-muted">Loading…</p>}</main>
    </div>
  );
}

function Store() {
  const { showLook } = useSession();
  const [store, setStore] = useState<StoreView | "failed" | null>(null);
  const [message, setMessage] = useState<keyof typeof MESSAGES | null>(null);
  const [buying, setBuying] = useState<StoreLook | null>(null);
  const [busy, setBusy] = useState(false);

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

  if (store === null) return <p className="text-muted">Loading…</p>;
  if (store === "failed") return <Card><p className="m-0">We couldn't load the store.</p></Card>;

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

  const tile = (look: StoreLook) => (
    <li key={look.id} className="flex flex-col items-center gap-1 text-center">
      {look.kind === "avatar" && <PlayerAvatar avatarId={look.id} backgroundId={current.backgroundId} label={look.name} />}
      {look.kind === "pose" && <img src={assetUrl(`looks/poses/${look.id}.webp`)} alt={look.name} className="h-20 object-contain" />}
      {look.kind === "background" && (
        <span role="img" aria-label={look.name} className="relative size-20 overflow-hidden rounded-tab shadow-card">
          <LookBackground id={look.id} />
        </span>
      )}
      <span className="text-xs font-semibold">{look.kind === "avatar" ? "" : look.name}</span>
      {isWorn(look) ? (
        <span className="text-xs font-bold">In use</span>
      ) : look.owned ? (
        <button type="button" disabled={busy} onClick={() => wear(look)} className="min-h-11 rounded-tab bg-ink px-3 text-sm font-bold text-card">
          Use {look.kind}
        </button>
      ) : (
        <>
          {look.streakDays !== null && <span className="text-xs text-muted">Free at a {look.streakDays}-day streak</span>}
          {look.price !== null && (
            <button type="button" disabled={busy} onClick={() => setBuying(look)} className="min-h-11 rounded-tab bg-amber px-3 text-sm font-bold text-ink">
              Buy for {formatCoins(look.price)} LC
            </button>
          )}
        </>
      )}
    </li>
  );

  return (
    <>
      <Card>
        {current.poseId !== null ? (
          <PlayerPose poseId={current.poseId} backgroundId={current.backgroundId} label="Your look" />
        ) : (
          <div className="flex justify-center">
            <PlayerAvatar avatarId={current.avatarId} backgroundId={current.backgroundId} size="large" label="Your look" />
          </div>
        )}
        <p className="m-0 text-center font-semibold">{formatCoins(store.balance)} LC</p>
        <p className="m-0 min-h-6 text-center font-semibold" aria-live="polite">
          {message === null ? "" : MESSAGES[message]}
        </p>
      </Card>
      {(["avatar", "pose", "background"] as const).map((kind) => (
        <Card key={kind}>
          <h2 className="m-0 text-base font-extrabold">{kind === "avatar" ? "Avatars" : kind === "pose" ? "Podium poses" : "Backgrounds"}</h2>
          <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0">{section(kind).map(tile)}</ul>
        </Card>
      ))}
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
    </>
  );
}
