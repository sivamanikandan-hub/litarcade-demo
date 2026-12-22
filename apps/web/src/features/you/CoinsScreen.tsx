import { useNavigate } from "react-router";
import { ArrowIcon, BackTopBar, ListRow, SparkIcon } from "../../design-system";
import { formatNumber, formatPlayerDate } from "../../lib/dates";
import { useLoad } from "../../lib/useLoad";
import { CoinCard } from "../coins/CoinCard";
import { LOOKS_PATH } from "../looks/LooksScreen";
import { youApi } from "./youApi";

/** 100 LC = Rs 1 (Jan, 9 Dec 2026). */
const COINS_PER_RUPEE = 100;

/** Lit Coins page (prototype Y2): balance, the store, waiting streak road rewards, and history. */
export function CoinsScreen() {
  const navigate = useNavigate();
  const history = useLoad(youApi.coinHistory);
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col pt-(--safe-top) pb-(--safe-bottom)">
      <BackTopBar title="Lit Coins" onBack={() => navigate("/you")} />
      <main className="flex flex-col gap-2.5 px-4 pt-3 pb-6">
        {history.state.status === "loading" && <p className="text-muted">Loading…</p>}
        {history.state.status === "failed" && <p>We couldn't load your Lit Coins.</p>}
        {history.state.status === "ready" && (
          <>
            <section className="flex flex-col items-center rounded-hero bg-amber px-4 py-4 shadow-card">
              <b className="text-big">{formatNumber(history.state.data.balance)}</b>
              <span className="text-xs">Worth about ₹{(history.state.data.balance / COINS_PER_RUPEE).toFixed(2)} when wallet moves open</span>
            </section>
            <ListRow to={LOOKS_PATH} icon={<SparkIcon />} label="Lit Coin store" detail="Spend on poses, avatars and backgrounds. Moving coins to your KYN wallet comes later." end={<ArrowIcon />} />
            <CoinCard onlyWhenWaiting />
            <h2 className="m-0 mt-1 text-title font-extrabold">History</h2>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {history.state.data.rows.map((row) => (
                <li key={row.id} className="flex items-center gap-2 rounded-tab bg-card px-3 py-2 text-sm font-semibold shadow-icon-button">
                  <span className="flex-1">{row.label}</span>
                  <span className="text-xs text-muted">{formatPlayerDate(row.date)}</span>
                  <b className="w-16 text-right">{row.amount > 0 ? `+${formatNumber(row.amount)}` : `−${formatNumber(-row.amount)}`}</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
