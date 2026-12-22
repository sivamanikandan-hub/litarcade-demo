import { useEffect, useState } from "react";
import { litArcadeApi, type CoinSummary } from "../../api/litArcadeApi";
import { Button, Card } from "../../design-system";

const formatCoins = (amount: number) => amount.toLocaleString("en-IN");

/**
 * The player's Lit Coins and their waiting streak road rewards. Rewards are claimed by
 * tapping, never paid automatically (Jan, 14 Dec 2026), and never expire.
 */
export function CoinCard({ onlyWhenWaiting = false }: { onlyWhenWaiting?: boolean }) {
  const [coins, setCoins] = useState<CoinSummary | "failed" | null>(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    let active = true;
    litArcadeApi.getCoins().then(
      (summary) => active && setCoins(summary),
      () => active && setCoins("failed"),
    );
    return () => {
      active = false;
    };
  }, []);

  if (coins === null) return null;
  if (coins === "failed") {
    return (
      <Card>
        <p className="m-0">We couldn't load your Lit Coins.</p>
      </Card>
    );
  }

  const waiting = coins.unclaimed.reduce((total, reward) => total + reward.amount, 0);
  if (onlyWhenWaiting && waiting === 0) return null;
  const claim = async () => {
    setClaiming(true);
    try {
      setCoins(await litArcadeApi.claimCoins());
    } catch {
      // Nothing was paid twice; the card stays as it was and the player can tap again.
    } finally {
      setClaiming(false);
    }
  };

  return (
    <Card>
      <p className="m-0 text-sm font-semibold text-muted">Lit Coins</p>
      <p className="m-0 text-3xl font-extrabold">{formatCoins(coins.balance)} LC</p>
      {waiting > 0 && (
        <>
          <p className="m-0">Your streak road has rewards waiting.</p>
          <Button disabled={claiming} onClick={() => void claim()}>
            Claim {formatCoins(waiting)} LC
          </Button>
        </>
      )}
    </Card>
  );
}
