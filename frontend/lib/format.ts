import type { Category } from "./api";

const TZ = "Europe/Paris";
const price = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const priceExact = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateTime = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: TZ });
const dayFmt = part({ day: "2-digit" });
const monthFmt = part({ month: "short" });
const weekdayFmt = part({ weekday: "short" });
const numericFmt = part({ day: "2-digit", month: "2-digit" });

/** 45 € / 45,50 € / Gratuit */
export const formatPrice = (cents: number) => (cents === 0 ? "Gratuit" : price.format(cents / 100));
/** Toujours avec centimes, pour les totaux. */
export const formatTotal = (cents: number) => (cents === 0 ? "Gratuit" : priceExact.format(cents / 100));

/** « vendredi 5 mars 2027 » */
export const formatDate = (iso: string) => dateTime.format(new Date(iso));
/** « 20:00 » */
export const formatTime = (iso: string) => time.format(new Date(iso));

/** Morceaux de date pour les affiches : 05 / MARS / VEN. / 05.03 */
export function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    day: dayFmt.format(d),
    month: monthFmt.format(d).replace(".", "").toUpperCase(),
    weekday: weekdayFmt.format(d).replace(".", ""),
    numeric: numericFmt.format(d).replace("/", "."),
    time: time.format(d),
  };
}

export const CATEGORY_LABELS: Record<Category, string> = {
  CONCERT: "Concert",
  THEATRE: "Théâtre",
  SPORT: "Sport",
  CONFERENCE: "Conférence",
  FESTIVAL: "Festival",
};

export type Availability = { label: string; tone: "soldout" | "low" | "ok" };

export function availability(available: number, total: number): Availability {
  if (available === 0) return { label: "Complet", tone: "soldout" };
  if (available <= Math.max(10, total * 0.02)) {
    return { label: `Plus que ${available} place${available > 1 ? "s" : ""}`, tone: "low" };
  }
  return { label: `${available.toLocaleString("fr-FR")} places`, tone: "ok" };
}
