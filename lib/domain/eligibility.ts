// Return-window rule (R3). Dates are plain "YYYY-MM-DD" strings, so no time-of-day surprises.

/** Today's date in the shop's time zone. */
export function todayIso(now: Date = new Date(), timeZone = process.env.APP_TIMEZONE ?? "Europe/Nicosia"): string {
  // the en-CA locale formats dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isInsideWindow(orderDate: string, windowDays: number, today: string): boolean {
  return today <= addDays(orderDate, windowDays);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-09-18" → "18 Sep 2026", the same on every machine. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number) as [number, number, number];
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function windowMessage(orderDate: string, windowDays: number): string {
  return `This order was placed on ${formatDate(orderDate)}. The return window is ${windowDays} days.`;
}
