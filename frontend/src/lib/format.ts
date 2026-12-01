import type { EventCategory } from "./api";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", timeZone: "Europe/Paris" });
const monthFormat = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "Europe/Paris" });
const priceFormat = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatDay = (iso: string) => dayFormat.format(new Date(iso));
export const formatMonth = (iso: string) => monthFormat.format(new Date(iso)).replace(".", "");
export const formatPrice = (amount: number) => (amount === 0 ? "Gratuit" : priceFormat.format(amount));

export const categoryLabels: Record<EventCategory, string> = {
  CONCERT: "Concert",
  THEATRE: "Théâtre",
  SPORT: "Sport",
  FESTIVAL: "Festival",
  CONFERENCE: "Conférence",
};

/** Dégradé "affiche" propre à chaque catégorie (classes définies dans globals.css). */
export const categoryPoster: Record<EventCategory, string> = {
  CONCERT: "poster-concert",
  THEATRE: "poster-theatre",
  SPORT: "poster-sport",
  FESTIVAL: "poster-festival",
  CONFERENCE: "poster-conference",
};

/** Niveau de remplissage pour l'indicateur de places. */
export function availability(available: number, capacity: number) {
  const ratio = available / capacity;
  if (available === 0) return { label: "Complet", color: "danger" as const };
  if (ratio <= 0.25 || available <= 10) return { label: "Dernières places", color: "warning" as const };
  return { label: "Disponible", color: "success" as const };
}
