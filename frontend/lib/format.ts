import type { Category } from "./api";

const price = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateTime = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
const shortDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

export const formatPrice = (cents: number) => (cents === 0 ? "Gratuit" : price.format(cents / 100));

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

export const formatShortDate = (iso: string) => shortDate.format(new Date(iso));

export const CATEGORY_LABELS: Record<Category, string> = {
  CONCERT: "Concert",
  THEATRE: "Théâtre",
  SPORT: "Sport",
  CONFERENCE: "Conférence",
  FESTIVAL: "Festival",
};

/** "Plus que 12 places", "Complet"… */
export function seatsLabel(available: number, total: number) {
  if (available === 0) return "Complet";
  if (available <= Math.max(10, total * 0.05)) return `Plus que ${available} place${available > 1 ? "s" : ""}`;
  return `${available.toLocaleString("fr-FR")} places`;
}
