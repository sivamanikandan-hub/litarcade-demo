import { useEffect, useState } from "react";
import { litArcadeApi, type Streak } from "../../api/litArcadeApi";
import { Card } from "../../design-system";

/** The player's streak on Home. Hidden for guests and while loading. */
export function StreakCard() {
  const [streak, setStreak] = useState<Streak | null>(null);
  useEffect(() => {
    litArcadeApi.getStreak().then(setStreak, () => setStreak(null));
  }, []);
  if (streak === null) return null;
  return (
    <Card>
      <p className="m-0 text-sm font-semibold text-muted">Your streak</p>
      <p className="m-0 text-3xl font-extrabold">
        {streak.currentDays} {streak.currentDays === 1 ? "day" : "days"}
      </p>
      <p className="m-0 text-sm text-muted">Play any 3 games a day to keep it going. Best: {streak.bestDays}</p>
    </Card>
  );
}
