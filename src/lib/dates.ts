/** Dates are plain YYYY-MM-DD strings in the user's own time zone. */
const pad = (value: number) => String(value).padStart(2, "0");
const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parse = (iso: string) => {
  const [year, month, day = 1] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const today = () => toIso(new Date());

export function addDays(iso: string, days: number): string {
  const date = parse(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

export const daysBetween = (from: string, to: string) =>
  Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);

export const formatDate = (iso: string) =>
  parse(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

export const formatMonth = (iso: string) =>
  parse(iso).toLocaleDateString("en-PH", { month: "long", year: "numeric" });

export function describeDue(iso: string, now = today()): string {
  const days = daysBetween(now, iso);
  if (days < 0) return `${-days} ${days === -1 ? "day" : "days"} overdue`;
  if (days === 0) return "Due today";
  if (days <= 14) return `Due in ${days} ${days === 1 ? "day" : "days"}`;
  return `Due ${formatDate(iso)}`;
}
