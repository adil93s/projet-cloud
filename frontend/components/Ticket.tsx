import type { ReactNode } from "react";
import Link from "next/link";
import type { Booking } from "@/lib/api";
import { CATEGORY_LABELS, dateParts, formatDate, formatTotal } from "@/lib/format";

/** Un vrai billet : partie principale, ligne de découpe à encoches, talon avec code-barres. */
export function Ticket({ booking, category, footer }: { booking: Booking; category?: keyof typeof CATEGORY_LABELS; footer?: ReactNode }) {
  const date = dateParts(booking.eventStartsAt);
  const cancelled = booking.status === "CANCELLED";

  return (
    <div className="flex flex-col gap-3">
      <div className="[filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.10))_drop-shadow(0_18px_30px_rgb(0_0_0/0.10))]">
        <article className="ticket relative grid overflow-hidden bg-surface sm:grid-cols-[1fr_200px]">
          <div className={`flex min-w-0 flex-col gap-5 p-6 sm:p-8 ${cancelled ? "opacity-45" : ""}`}>
            <div className="flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-widest text-muted">
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-signal" />
                Billet{category ? ` · ${CATEGORY_LABELS[category]}` : ""}
              </span>
              <span>N° {booking.reference}</span>
            </div>
            <Link href={`/events/${booking.eventId}`} className="font-poster text-balance text-4xl hover:text-signal sm:text-5xl">
              {booking.eventTitle}
            </Link>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 text-sm sm:grid-cols-[1.4fr_1fr_auto]">
              <Info label="Date" value={<span className="first-letter:uppercase">{formatDate(booking.eventStartsAt)}</span>} />
              <Info label="Ouverture" value={date.time} />
              <Info label="Lieu" value={`${booking.eventVenue}, ${booking.eventCity}`} className="col-span-2 sm:col-span-1 sm:col-start-1 sm:row-start-2" />
              <Info label="Au nom de" value={booking.customerName} className="sm:row-start-2" />
              <Info label="Places" value={`× ${booking.quantity}`} className="sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:text-right" big />
            </dl>
          </div>

          {/* Talon */}
          <div
            className={`flex h-[104px] items-center gap-4 border-t-2 border-dashed border-line px-6 sm:h-auto sm:flex-col sm:items-stretch sm:justify-between sm:gap-6 sm:border-l-2 sm:border-t-0 sm:p-6 ${cancelled ? "opacity-45" : ""}`}
          >
            <Barcode value={booking.reference} className="h-14 w-28 shrink-0 text-ink sm:h-20 sm:w-full" />
            <div className="flex flex-1 items-center justify-between gap-3 sm:flex-col sm:items-start">
              <span className="whitespace-nowrap font-mono text-sm font-medium tracking-[0.12em] sm:tracking-[0.2em]">{booking.reference}</span>
              <span className="font-display text-2xl font-semibold">{formatTotal(booking.totalCents)}</span>
            </div>
          </div>

          {cancelled && (
            <span className="font-poster pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-lg border-[5px] border-signal px-5 py-2 text-5xl text-signal opacity-90 sm:text-6xl">
              Annulé
            </span>
          )}
        </article>
      </div>
      {footer}
    </div>
  );
}

function Info({ label, value, className = "", big }: { label: string; value: ReactNode; className?: string; big?: boolean }) {
  return (
    <div className={className}>
      <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className={big ? "font-poster text-4xl" : "font-medium"}>{value}</dd>
    </div>
  );
}

/** Barres pseudo-aléatoires mais déterministes : toujours le même code pour une référence. */
function barsFor(value: string) {
  let seed = [...value].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 7);
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 2 ** 32;
  const bars: { x: number; w: number }[] = [];
  for (let x = 0; x < 120; ) {
    const w = 1 + Math.floor(next() * 3);
    if (next() > 0.3) bars.push({ x, w });
    x += w + 1 + Math.floor(next() * 2);
  }
  return bars;
}

/** Code-barres décoratif du talon. */
function Barcode({ value, className }: { value: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 40" preserveAspectRatio="none" className={className} aria-hidden>
      {barsFor(value).map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={40} fill="currentColor" />
      ))}
    </svg>
  );
}
