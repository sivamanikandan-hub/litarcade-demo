/** Date wording for players (copy voice: "Tue, 5 Jan 2027"). Dates are IST "YYYY-MM-DD" strings. */
const day = (date: string) => new Date(`${date}T00:00:00Z`);

export const formatPlayerDate = (date: string) =>
  day(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace(/^(\w+) /, "$1, ");

/** "MON 22 DEC" for the Home hero. */
export const formatHeroDate = (date: string) => day(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "").toUpperCase();

export const weekdayShort = (date: string) => day(date).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }).toUpperCase();
export const dayOfMonth = (date: string) => day(date).getUTCDate();
export const monthShort = (date: string) => day(date).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }).toUpperCase();
export const monthYear = (date: string) => day(date).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export const formatNumber = (n: number) => n.toLocaleString("en-IN");

export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}
