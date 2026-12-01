import { Card, Chip, Label, Meter } from "@heroui/react";
import Link from "next/link";
import type { EventItem } from "@/lib/api";
import {
  availability,
  categoryLabels,
  categoryPoster,
  formatDate,
  formatDay,
  formatMonth,
  formatPrice,
} from "@/lib/format";

export function EventCard({ event }: { event: EventItem }) {
  const status = availability(event.availableSeats, event.capacity);
  const sold = event.capacity - event.availableSeats;

  return (
    <Link
      href={`/events/${event.id}`}
      className="card-lift block rounded-[calc(var(--radius)*1.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      aria-label={`${event.title}, ${formatDate(event.startsAt)}`}
    >
      <Card className="h-full overflow-hidden p-0">
        <div className={`poster ${categoryPoster[event.category]} flex h-36 items-start justify-between p-4 text-white`}>
          <Chip size="sm" variant="primary" className="bg-black/30 text-white backdrop-blur">
            {categoryLabels[event.category]}
          </Chip>
          <div className="rounded-xl bg-white/95 px-3 py-1.5 text-center text-ink shadow-lg">
            <div className="font-display text-2xl leading-none font-bold">{formatDay(event.startsAt)}</div>
            <div className="text-xs font-semibold tracking-wide uppercase">{formatMonth(event.startsAt)}</div>
          </div>
        </div>
        <Card.Header className="px-4 pt-3">
          <Card.Title className="font-display text-lg leading-snug">{event.title}</Card.Title>
          <Card.Description>
            {event.venue} · {event.city}
          </Card.Description>
        </Card.Header>
        <Card.Content className="px-4">
          <Meter
            aria-label="Places vendues"
            value={sold}
            maxValue={event.capacity}
            size="sm"
            color={status.color}
          >
            <Label className="text-xs text-muted">
              {event.soldOut ? "Complet" : `${event.availableSeats.toLocaleString("fr-FR")} places restantes`}
            </Label>
            <Meter.Track>
              <Meter.Fill />
            </Meter.Track>
          </Meter>
        </Card.Content>
        <Card.Footer className="flex items-center justify-between px-4 pb-4">
          <span className="font-display text-xl font-bold">{formatPrice(event.price)}</span>
          <Chip size="sm" color={status.color} variant="soft">
            {status.label}
          </Chip>
        </Card.Footer>
      </Card>
    </Link>
  );
}
