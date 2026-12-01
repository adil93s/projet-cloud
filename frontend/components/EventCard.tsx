import Image from "next/image";
import Link from "next/link";
import { Card, Chip, Skeleton } from "@heroui/react";
import { Calendar, MapPin } from "@gravity-ui/icons";
import type { Event } from "@/lib/api";
import { CATEGORY_LABELS, formatPrice, formatShortDate, seatsLabel } from "@/lib/format";

export function EventCard({ event }: { event: Event }) {
  const soldOut = event.availableSeats === 0;
  return (
    <Link href={`/events/${event.id}`} className="group block rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-focus">
      <Card className="h-full overflow-hidden p-0 transition-shadow group-hover:shadow-lg">
        <div className="relative aspect-[16/10] overflow-hidden bg-default">
          {event.imageUrl && (
            <Image
              src={event.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <Chip size="sm" variant="secondary" className="absolute left-3 top-3 bg-surface/90 backdrop-blur">
            {CATEGORY_LABELS[event.category]}
          </Chip>
        </div>
        <Card.Header className="gap-1 px-5 pt-4">
          <Card.Title className="font-display text-lg leading-snug">{event.title}</Card.Title>
          <Card.Description className="flex flex-col gap-1 text-sm">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5 shrink-0" /> {formatShortDate(event.startsAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" /> {event.venue}, {event.city}
            </span>
          </Card.Description>
        </Card.Header>
        <Card.Footer className="mt-auto flex items-center justify-between px-5 pb-5 pt-3">
          <span className="font-display text-lg font-semibold">{formatPrice(event.priceCents)}</span>
          <Chip size="sm" variant="soft" color={soldOut ? "danger" : event.availableSeats <= 10 ? "warning" : "success"}>
            {seatsLabel(event.availableSeats, event.totalSeats)}
          </Chip>
        </Card.Footer>
      </Card>
    </Link>
  );
}

export function EventCardSkeleton() {
  return (
    <Card className="overflow-hidden p-0">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="flex flex-col gap-2 px-5 py-4">
        <Skeleton className="h-5 w-3/4 rounded-md" />
        <Skeleton className="h-4 w-1/2 rounded-md" />
        <Skeleton className="h-4 w-2/3 rounded-md" />
      </div>
    </Card>
  );
}
