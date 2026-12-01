/**
 * Client des deux microservices. Toutes les URL sont relatives : c'est la gateway
 * (Istio sur Kubernetes, nginx en docker compose) qui route /api/events vers
 * catalog-service et /api/bookings vers booking-service.
 */

export const CATEGORIES = ["CONCERT", "THEATRE", "SPORT", "CONFERENCE", "FESTIVAL"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Event = {
  id: number;
  title: string;
  description: string | null;
  category: Category;
  venue: string;
  city: string;
  startsAt: string;
  priceCents: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string | null;
};

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export type Booking = {
  reference: string;
  eventId: number;
  eventTitle: string;
  eventVenue: string;
  eventCity: string;
  eventStartsAt: string;
  customerName: string;
  customerEmail: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt: string | null;
};

export type NewBooking = {
  eventId: number;
  customerName: string;
  customerEmail: string;
  quantity: number;
};

/** Erreur HTTP d'un service, avec le `detail` de sa réponse problem+json. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}) },
    });
  } catch {
    throw new ApiError(0, "Impossible de joindre le serveur.");
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, problem?.detail ?? `Erreur ${response.status}`);
  }
  return response.json() as Promise<T>;
}

/** Fetcher SWR : la clé est l'URL. */
export const fetcher = <T>(url: string) => request<T>(url);

export const eventsUrl = (category?: Category) =>
  category ? `/api/events?category=${category}` : "/api/events";

export const eventUrl = (id: number | string) => `/api/events/${id}`;

export const bookingsUrl = (email: string) => `/api/bookings?email=${encodeURIComponent(email)}`;

export const createBooking = (booking: NewBooking) =>
  request<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(booking) });

export const cancelBooking = (reference: string) =>
  request<Booking>(`/api/bookings/${encodeURIComponent(reference)}/cancel`, { method: "POST" });
