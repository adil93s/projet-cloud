// Client HTTP des API REST exposées par la gateway (même origine que le front).

export type EventCategory = "CONCERT" | "THEATRE" | "SPORT" | "FESTIVAL" | "CONFERENCE";

export interface EventItem {
  id: number;
  title: string;
  description: string | null;
  category: EventCategory;
  venue: string;
  city: string;
  startsAt: string;
  price: number;
  capacity: number;
  availableSeats: number;
  imageUrl: string | null;
  soldOut: boolean;
}

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
  reference: string;
  eventId: number;
  eventTitle: string;
  eventVenue: string;
  eventStartsAt: string;
  customerName: string;
  customerEmail: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface BookingRequest {
  eventId: number;
  quantity: number;
  customerName: string;
  customerEmail: string;
}

/** Erreur renvoyée par l'API au format RFC 9457 (application/problem+json). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}) },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Impossible de joindre le serveur. Vérifiez votre connexion.");
  }
  if (!response.ok) {
    let detail = `Erreur ${response.status}`;
    try {
      const problem = await response.json();
      detail = problem.detail ?? problem.title ?? detail;
    } catch {
      // corps vide ou non JSON (ex. 403 renvoyé par le mesh)
    }
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<T>;
}

export const api = {
  events: (category?: EventCategory) =>
    request<EventItem[]>(category ? `/api/events?category=${category}` : "/api/events"),
  event: (id: number) => request<EventItem>(`/api/events/${id}`),
  book: (body: BookingRequest) =>
    request<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(body) }),
  bookingsByEmail: (email: string) =>
    request<Booking[]>(`/api/bookings?email=${encodeURIComponent(email)}`),
  cancel: (reference: string) =>
    request<Booking>(`/api/bookings/${encodeURIComponent(reference)}/cancel`, { method: "POST" }),
};
