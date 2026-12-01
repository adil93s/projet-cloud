"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { Chip, Skeleton } from "@heroui/react";
import { ArrowLeft, Calendar, MapPin, Persons } from "@gravity-ui/icons";
import { eventUrl, fetcher, type Event } from "@/lib/api";
import { CATEGORY_LABELS, formatDateTime, formatPrice, seatsLabel } from "@/lib/format";
import { BookingForm } from "./BookingForm";
import { ErrorAlert } from "./ErrorAlert";

export function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: event, error, mutate } = useSWR<Event>(eventUrl(id), fetcher);

  return (
    <div className="flex flex-col gap-6 pt-8">
      <Link href="/" className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> Tous les événements
      </Link>

      {error ? (
        <ErrorAlert title="Événement indisponible" error={error} onRetry={() => mutate()} />
      ) : !event ? (
        <EventDetailsSkeleton />
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <article className="flex flex-col gap-5">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-default">
              {event.imageUrl && (
                <Image src={event.imageUrl} alt="" fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip size="sm" variant="secondary">{CATEGORY_LABELS[event.category]}</Chip>
              <Chip size="sm" variant="soft" color={event.availableSeats === 0 ? "danger" : "success"}>
                {seatsLabel(event.availableSeats, event.totalSeats)}
              </Chip>
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{event.title}</h1>
            <ul className="flex flex-col gap-2 text-muted">
              <li className="flex items-center gap-2 first-letter:uppercase">
                <Calendar className="size-4 shrink-0" />
                <span className="first-letter:uppercase">{formatDateTime(event.startsAt)}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" /> {event.venue}, {event.city}
              </li>
              <li className="flex items-center gap-2">
                <Persons className="size-4 shrink-0" /> {event.totalSeats.toLocaleString("fr-FR")} places au total ·{" "}
                {formatPrice(event.priceCents)} la place
              </li>
            </ul>
            {event.description && <p className="text-lg leading-relaxed">{event.description}</p>}
          </article>
          <aside className="lg:sticky lg:top-24">
            <BookingForm key={event.id} event={event} onBooked={() => mutate()} />
          </aside>
        </div>
      )}
    </div>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-[16/9] rounded-3xl" />
        <Skeleton className="h-9 w-2/3 rounded-lg" />
        <Skeleton className="h-5 w-1/2 rounded-md" />
      </div>
      <Skeleton className="h-96 rounded-3xl" />
    </div>
  );
}
