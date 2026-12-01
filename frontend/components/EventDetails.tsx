"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { Button, Skeleton, buttonVariants } from "@heroui/react";
import { ArrowLeft } from "@gravity-ui/icons";
import { eventUrl, fetcher, type Booking, type Event } from "@/lib/api";
import { CATEGORY_LABELS, availability, dateParts, formatDate, formatPrice } from "@/lib/format";
import { BookingForm } from "./BookingForm";
import { ErrorAlert } from "./ErrorAlert";
import { Ticket } from "./Ticket";

export function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: event, error, mutate } = useSWR<Event>(eventUrl(id), fetcher);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  if (error) {
    return (
      <Shell>
        <ErrorAlert title="Événement indisponible" error={error} onRetry={() => mutate()} />
      </Shell>
    );
  }
  if (!event) return <EventDetailsSkeleton />;

  const date = dateParts(event.startsAt);
  const seats = availability(event.availableSeats, event.totalSeats);

  return (
    <Shell>
      {/* Bandeau affiche */}
      <header className="relative min-h-[440px] overflow-hidden rounded-[28px] bg-ink text-white sm:min-h-[520px]">
        {event.imageUrl && <Image src={event.imageUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-75" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
        <div className="relative flex min-h-[440px] flex-col justify-end gap-5 p-6 sm:min-h-[520px] sm:p-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-white/85">
            <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur">{CATEGORY_LABELS[event.category]}</span>
            <span>
              {date.weekday} {date.day} {date.month} · {date.time}
            </span>
          </div>
          <h1 className="font-poster max-w-5xl text-balance text-[clamp(3rem,9vw,7.5rem)]">{event.title}</h1>
          <p className="font-serif text-2xl italic text-white/90 sm:text-3xl">
            {event.venue}, {event.city}
          </p>
        </div>
      </header>

      {confirmed ? (
        <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 py-6">
          <div>
            <p className="font-poster text-[clamp(3rem,8vw,5.5rem)]">
              C&apos;est réservé<span className="text-signal">.</span>
            </p>
            <p className="mt-2 font-serif text-2xl italic text-muted">
              Rendez-vous le {formatDate(event.startsAt).replace(/^\w+ /, "")} à {date.time}. Votre billet :
            </p>
          </div>
          <Ticket booking={confirmed} category={event.category} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/tickets" className={buttonVariants({ variant: "primary", size: "lg" })}>
              Voir tous mes billets
            </Link>
            <Button variant="secondary" size="lg" onPress={() => setConfirmed(null)}>
              Réserver d&apos;autres places
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_420px]">
          <article className="flex flex-col gap-10">
            {event.description && (
              <p className="font-serif text-3xl leading-[1.25] sm:text-[40px]">
                <span className="float-left mr-3 font-poster text-[88px] leading-[0.8] text-signal">{event.description[0]}</span>
                {event.description.slice(1)}
              </p>
            )}
            <dl className="grid border-t border-ink sm:grid-cols-2">
              <Fact label="Date" value={<span className="first-letter:uppercase">{formatDate(event.startsAt)}</span>} />
              <Fact label="Ouverture des portes" value={date.time} />
              <Fact label="Lieu" value={event.venue} />
              <Fact label="Ville" value={event.city} />
              <Fact label="Jauge" value={`${event.totalSeats.toLocaleString("fr-FR")} places`} />
              <Fact
                label="Disponibilité"
                value={<span className={seats.tone === "ok" ? "" : "text-signal"}>{seats.label}</span>}
              />
            </dl>
          </article>
          <aside className="lg:sticky lg:top-24">
            <BookingForm
              key={event.id}
              event={event}
              onStockChanged={() => mutate()}
              onBooked={(booking) => {
                setConfirmed(booking);
                mutate();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
            <p className="mt-4 text-center text-sm text-muted">
              Tarif unique {formatPrice(event.priceCents)} · 10 places max. par réservation
            </p>
          </aside>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-6 sm:px-8">
      <Link href="/" className="flex w-fit items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Le programme
      </Link>
      {children}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-4 sm:odd:pr-6 sm:even:pl-6">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-14 sm:px-8">
      <Skeleton className="h-[440px] rounded-[28px] sm:h-[520px]" />
      <div className="grid gap-12 lg:grid-cols-[1fr_420px]">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-4/5 rounded-md" />
          <Skeleton className="h-10 w-2/3 rounded-md" />
        </div>
        <Skeleton className="h-[520px] rounded-3xl" />
      </div>
    </div>
  );
}
