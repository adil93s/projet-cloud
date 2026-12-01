"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import { Skeleton, Tabs, type Key } from "@heroui/react";
import { ArrowUpRight } from "@gravity-ui/icons";
import { CATEGORIES, eventsUrl, fetcher, type Category, type Event } from "@/lib/api";
import { CATEGORY_LABELS, availability, dateParts, formatPrice } from "@/lib/format";
import { ErrorAlert } from "./ErrorAlert";
import { FeaturedEvent } from "./FeaturedEvent";
import { Marquee } from "./Marquee";

const ALL = "ALL";

export function Programme() {
  const [category, setCategory] = useState<Category | typeof ALL>(ALL);
  // Tout le programme (affiche + compteurs) et la liste filtrée côté serveur (?category=).
  const all = useSWR<Event[]>(eventsUrl(), fetcher);
  const filtered = useSWR<Event[]>(eventsUrl(category === ALL ? undefined : category), fetcher);

  const featured = all.data?.find((e) => e.availableSeats > 0 && e.totalSeats >= 1000);
  const count = (c: Category | typeof ALL) => (c === ALL ? all.data?.length : all.data?.filter((e) => e.category === c).length);

  return (
    <div className="flex flex-col gap-16">
      <section className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-8 sm:pt-8">
        {all.error ? (
          <ErrorAlert title="Le catalogue ne répond pas" error={all.error} onRetry={() => all.mutate()} />
        ) : featured ? (
          <FeaturedEvent event={featured} />
        ) : (
          <Skeleton className="h-[540px] rounded-[28px] sm:h-[620px]" />
        )}
      </section>

      <Marquee />

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col gap-6 border-b border-ink pb-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-poster text-[clamp(3.5rem,9vw,7rem)]">
            Le programme<span className="font-serif text-[0.55em] font-normal normal-case italic tracking-normal text-signal"> de la saison</span>
          </h1>
          <Tabs variant="secondary" selectedKey={category} onSelectionChange={(key: Key) => setCategory(key as Category | typeof ALL)}>
            <Tabs.ListContainer className="overflow-x-auto">
              <Tabs.List aria-label="Catégorie" className="w-fit">
                {[ALL, ...CATEGORIES].map((id) => (
                  <Tabs.Tab key={id} id={id} className="whitespace-nowrap px-3 text-[15px]">
                    {id === ALL ? "Tout" : CATEGORY_LABELS[id as Category]}
                    <sup className="ml-1 font-mono text-[10px] text-muted">{count(id as Category | typeof ALL) ?? ""}</sup>
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
        </div>

        {filtered.error ? (
          <div className="pt-6">
            <ErrorAlert title="Le catalogue ne répond pas" error={filtered.error} onRetry={() => filtered.mutate()} />
          </div>
        ) : (
          <ol>
            {filtered.data
              ? filtered.data.map((event, i) => <ProgrammeRow key={event.id} event={event} index={i} />)
              : Array.from({ length: 5 }, (_, i) => <RowSkeleton key={i} />)}
          </ol>
        )}
        {filtered.data?.length === 0 && (
          <p className="py-16 text-center font-serif text-2xl italic text-muted">Rien dans cette catégorie pour l&apos;instant.</p>
        )}
      </section>
    </div>
  );
}

function ProgrammeRow({ event, index }: { event: Event; index: number }) {
  const date = dateParts(event.startsAt);
  const seats = availability(event.availableSeats, event.totalSeats);
  const soldOut = seats.tone === "soldout";

  return (
    <li className="border-b border-line">
      <Link
        href={`/events/${event.id}`}
        className="group relative grid grid-cols-[64px_1fr_auto] items-center gap-4 py-6 outline-none focus-visible:bg-default sm:grid-cols-[96px_1fr_140px_32px] sm:gap-6 sm:py-8 lg:grid-cols-[120px_1fr_150px_150px_40px]"
      >
        {/* Date */}
        <div className="flex flex-col">
          <span className={`font-poster text-5xl sm:text-7xl ${soldOut ? "text-muted" : ""}`}>{date.day}</span>
          <span className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted">
            {date.month} · {date.weekday}
          </span>
        </div>

        {/* Titre + lieu */}
        <div className="min-w-0">
          <h3
            className={`font-display text-2xl font-semibold leading-tight tracking-tight transition-colors [font-variation-settings:'wdth'_90] group-hover:text-signal sm:text-[34px] ${soldOut ? "text-muted line-through decoration-2" : ""}`}
          >
            {event.title}
          </h3>
          <p className="mt-1 truncate text-sm text-muted sm:text-base">
            {event.venue} — {event.city} · {date.time}
          </p>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-muted lg:hidden">
            {CATEGORY_LABELS[event.category]}
          </p>
        </div>

        {/* Catégorie (desktop) */}
        <span className="hidden font-mono text-xs uppercase tracking-widest text-muted lg:block">
          {CATEGORY_LABELS[event.category]}
        </span>

        {/* Prix + jauge */}
        <div className="flex flex-col items-end text-right">
          <span className="font-display text-xl font-semibold sm:text-2xl">{soldOut ? "—" : formatPrice(event.priceCents)}</span>
          <span
            className={`mt-0.5 text-xs font-medium ${seats.tone === "low" ? "text-signal" : seats.tone === "soldout" ? "rounded-sm bg-ink px-1.5 py-0.5 uppercase tracking-wider text-paper" : "text-muted"}`}
          >
            {seats.label}
          </span>
        </div>

        <ArrowUpRight className="hidden size-6 justify-self-end text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal sm:block" />

        {/* Aperçu de l'affiche au survol (desktop) */}
        {event.imageUrl && (
          <div
            className={`pointer-events-none absolute right-[22%] top-1/2 z-10 hidden aspect-[4/5] w-48 -translate-y-1/2 scale-90 overflow-hidden rounded-xl opacity-0 shadow-2xl transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 lg:block ${index % 2 ? "rotate-3" : "-rotate-3"}`}
          >
            <Image src={event.imageUrl} alt="" fill sizes="192px" className="object-cover" />
          </div>
        )}
      </Link>
    </li>
  );
}

function RowSkeleton() {
  return (
    <li className="grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-line py-8 sm:grid-cols-[96px_1fr_140px_32px] sm:gap-6 lg:grid-cols-[120px_1fr_150px_150px_40px]">
      <Skeleton className="h-14 w-14 rounded-md sm:h-16 sm:w-20" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-2/3 rounded-md" />
        <Skeleton className="h-4 w-1/3 rounded-md" />
      </div>
      <Skeleton className="hidden h-4 w-20 rounded-md lg:block" />
      <Skeleton className="h-6 w-16 justify-self-end rounded-md" />
    </li>
  );
}
