/**
 * A player's name with their streak beside it, like a messaging-app streak.
 * Jan (15 Dec 2026): the streak shows next to the name everywhere: profile,
 * leaderboards, lobbies. Always use this component to show a player name.
 * No flame when the streak is 0.
 */
export function NameWithStreak({ name, streakDays, suffix }: { name: string; streakDays: number; suffix?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1">
      <span className="truncate">
        {name}
        {suffix}
      </span>
      {streakDays > 0 && (
        <span className="inline-flex flex-none items-center gap-0.5 font-extrabold" aria-label={`${streakDays} day streak`}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="fill-amber">
            <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3-1-6 1-9z" />
          </svg>
          <span aria-hidden="true">{streakDays}</span>
        </span>
      )}
    </span>
  );
}
