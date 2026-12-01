"use client";

import { Button, Chip } from "@heroui/react";
import type { Booking } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";

export function TicketCard({
  booking,
  onCancel,
  cancelling,
}: {
  booking: Booking;
  onCancel: (b: Booking) => void;
  cancelling: boolean;
}) {
  const cancelled = booking.status === "CANCELLED";
  return (
    <article
      className={`ticket flex flex-col overflow-hidden rounded-2xl bg-surface shadow-sm sm:flex-row ${cancelled ? "opacity-60" : ""}`}
      aria-label={`Billet ${booking.reference}`}
    >
      <div className="flex-1 space-y-1 p-5">
        <div className="flex items-center gap-2">
          <Chip size="sm" color={cancelled ? "danger" : "success"} variant="soft">
            {cancelled ? "Annulé" : "Confirmé"}
          </Chip>
          <span className="font-mono text-xs text-muted">{booking.reference}</span>
        </div>
        <h3 className={`font-display text-xl font-bold ${cancelled ? "line-through" : ""}`}>{booking.eventTitle}</h3>
        <p className="text-sm text-muted first-letter:uppercase">{formatDate(booking.eventStartsAt)}</p>
        <p className="text-sm text-muted">{booking.eventVenue}</p>
      </div>
      <div className="ticket-divider flex items-center justify-between gap-4 p-5 sm:w-56 sm:flex-col sm:items-end sm:justify-center">
        <div className="text-right">
          <div className="text-xs text-muted uppercase">{booking.quantity} place(s)</div>
          <div className="font-display text-2xl font-bold">{formatPrice(booking.totalPrice)}</div>
        </div>
        {!cancelled && (
          <Button size="sm" variant="danger-soft" isPending={cancelling} onPress={() => onCancel(booking)}>
            Annuler
          </Button>
        )}
      </div>
    </article>
  );
}
