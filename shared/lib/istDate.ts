/**
 * Lit Arcade's day is the India Standard Time day (UTC+05:30, no daylight saving).
 * Daily puzzles, streaks and boards all use it. Dates are "YYYY-MM-DD" strings.
 */
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

export function istDateOf(instant: Date): string {
  return new Date(instant.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** The calendar day before `date` ("2026-03-01" → "2026-02-28"). */
export function dayBefore(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}
