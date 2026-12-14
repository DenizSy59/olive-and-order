import { formatDate, todayIso } from "@/lib/domain/eligibility";

export function formatDateTime(value: Date): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: process.env.APP_TIMEZONE ?? "Europe/Nicosia",
  }).format(value);
  return `${formatDate(todayIso(value))}, ${time}`;
}
