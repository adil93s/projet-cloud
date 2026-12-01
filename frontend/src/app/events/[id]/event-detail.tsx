"use client";

import { Alert, Card, Chip, Skeleton } from "@heroui/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BookingForm } from "@/components/booking-form";
import { api, type EventItem } from "@/lib/api";
import { availability, categoryLabels, categoryPoster, formatDate, formatPrice } from "@/lib/format";

export function EventDetail({ id }: { id: number }) {
  const [event, setEvent] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.event(id).then(setEvent, (e: Error) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Événement introuvable</Alert.Title>
            <Alert.Description>
              {error} <Link className="underline" href="/">Retour au catalogue</Link>
            </Alert.Description>
          </Alert.Content>
        </Alert>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-6 w-1/2 rounded" />
        <Skeleton className="h-4 w-1/3 rounded" />
      </div>
    );
  }

  const status = availability(event.availableSeats, event.capacity);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/" className="mb-4 inline-flex text-sm text-muted hover:text-foreground">
        ← Tous les événements
      </Link>
      <div className={`poster ${categoryPoster[event.category]} rounded-3xl p-6 text-white sm:p-10`}>
        <Chip size="sm" variant="primary" className="bg-black/30 text-white">
          {categoryLabels[event.category]}
        </Chip>
        <h1 className="mt-4 max-w-3xl font-display text-3xl leading-tight font-extrabold sm:text-5xl">{event.title}</h1>
        <p className="mt-3 text-lg text-white/85 first-letter:uppercase">{formatDate(event.startsAt)}</p>
        <p className="text-white/85">
          {event.venue}, {event.city}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold">À propos</h2>
          <p className="text-lg leading-relaxed text-muted">{event.description ?? "Description à venir."}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Chip color={status.color} variant="soft">
              {status.label}
            </Chip>
            <Chip variant="soft">{event.capacity.toLocaleString("fr-FR")} places au total</Chip>
            <Chip variant="soft">{formatPrice(event.price)} la place</Chip>
          </div>
        </section>
        <Card className="h-fit lg:sticky lg:top-24">
          <Card.Header>
            <Card.Title className="font-display text-xl">Réserver</Card.Title>
            <Card.Description>
              {event.soldOut ? "Complet" : `${event.availableSeats.toLocaleString("fr-FR")} places disponibles`}
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <BookingForm
              event={event}
              onBooked={(b) =>
                setEvent({ ...event, availableSeats: event.availableSeats - b.quantity, soldOut: event.availableSeats - b.quantity === 0 })
              }
            />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
