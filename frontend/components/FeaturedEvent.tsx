import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import type { Event } from "@/lib/api";
import { CATEGORY_LABELS, dateParts, formatPrice } from "@/lib/format";

/** L'événement « à l'affiche », en grand format d'affiche. */
export function FeaturedEvent({ event }: { event: Event }) {
  const date = dateParts(event.startsAt);
  return (
    <Link
      href={`/events/${event.id}`}
      className="group relative block min-h-[540px] overflow-hidden rounded-[28px] bg-ink text-white outline-none focus-visible:ring-4 focus-visible:ring-signal sm:min-h-[620px]"
    >
      {event.imageUrl && (
        <Image
          src={event.imageUrl}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-80 transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />

      <div className="relative flex h-full min-h-[540px] flex-col justify-between p-6 sm:min-h-[620px] sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-mono text-xs uppercase tracking-widest backdrop-blur">
            <span className="size-2 animate-pulse rounded-full bg-signal" /> À l&apos;affiche
          </span>
          <div className="text-right font-mono text-xs uppercase tracking-widest text-white/80">
            {CATEGORY_LABELS[event.category]}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex items-end gap-4 font-mono text-sm uppercase tracking-widest text-white/85">
            <span className="font-poster text-7xl leading-none text-white sm:text-8xl">{date.day}</span>
            <span className="pb-2">
              {date.month} · {date.weekday}
              <br />
              {date.time}
            </span>
          </div>
          <h2 className="font-poster max-w-5xl text-balance text-[clamp(3.25rem,10vw,8.5rem)]">{event.title}</h2>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xl font-serif text-2xl italic leading-snug text-white/90 sm:text-3xl">
              {event.venue}, {event.city}
            </p>
            <span className="flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 text-base font-semibold text-black transition-colors group-hover:bg-signal group-hover:text-white">
              Réserver dès {formatPrice(event.priceCents)}
              <span className="grid size-9 place-items-center rounded-full bg-black text-white">
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
