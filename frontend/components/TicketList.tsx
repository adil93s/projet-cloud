"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Button, Card, Chip, EmptyState, Form, Input, Label, Skeleton, TextField, buttonVariants, toast } from "@heroui/react";
import { Calendar, MapPin, Ticket } from "@gravity-ui/icons";
import { ApiError, bookingsUrl, cancelBooking, fetcher, type Booking } from "@/lib/api";
import { formatDateTime, formatPrice } from "@/lib/format";
import { useStoredEmail } from "@/lib/use-stored-email";
import { ErrorAlert } from "./ErrorAlert";

export function TicketList() {
  const [email, setEmail] = useStoredEmail();
  const [draft, setDraft] = useState<string | null>(null);
  const { data, error, isLoading, mutate } = useSWR<Booking[]>(email ? bookingsUrl(email) : null, fetcher);

  return (
    <div className="flex flex-col gap-6">
      <Form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setEmail((draft ?? email).trim().toLowerCase());
          setDraft(null);
        }}
      >
        <TextField isRequired type="email" value={draft ?? email} onChange={setDraft} className="flex-1">
          <Label>E-mail utilisé pour réserver</Label>
          <Input placeholder="ada@exemple.fr" autoComplete="email" />
        </TextField>
        <Button type="submit" variant="primary">
          Afficher mes billets
        </Button>
      </Form>

      {error ? (
        <ErrorAlert title="Impossible de charger vos billets" error={error} onRetry={() => mutate()} />
      ) : isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
        </div>
      ) : data?.length === 0 ? (
        <EmptyState className="flex flex-col items-center gap-3 py-16 text-center">
          <Ticket className="size-8 text-muted" />
          <p className="text-muted">Aucun billet pour {email}.</p>
          <Link href="/" className={buttonVariants({ variant: "secondary" })}>
            Découvrir les événements
          </Link>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-4">
          {data?.map((booking) => (
            <li key={booking.reference}>
              <TicketCard booking={booking} onChanged={() => mutate()} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TicketCard({ booking, onChanged }: { booking: Booking; onChanged: () => void }) {
  const [cancelling, setCancelling] = useState(false);
  const cancelled = booking.status === "CANCELLED";

  async function cancel() {
    setCancelling(true);
    try {
      await cancelBooking(booking.reference);
      toast.success("Réservation annulée, les places sont remises en vente");
      onChanged();
    } catch (err) {
      toast.danger(err instanceof ApiError ? err.message : "L'annulation a échoué.");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <Card className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${cancelled ? "opacity-60" : ""}`}>
      <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-surface-secondary px-5 py-3 sm:w-40">
        <span className="text-[11px] uppercase tracking-widest text-muted">Référence</span>
        <span className="font-mono text-lg font-semibold tracking-wider">{booking.reference}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/events/${booking.eventId}`} className="font-display text-lg font-semibold hover:underline">
            {booking.eventTitle}
          </Link>
          <Chip size="sm" variant="soft" color={cancelled ? "danger" : "success"}>
            {cancelled ? "Annulée" : "Confirmée"}
          </Chip>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <Calendar className="size-3.5 shrink-0" />
          <span className="first-letter:uppercase">{formatDateTime(booking.eventStartsAt)}</span>
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" /> {booking.eventVenue}, {booking.eventCity}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="font-display text-lg font-semibold">{formatPrice(booking.totalCents)}</p>
          <p className="text-sm text-muted">
            {booking.quantity} place{booking.quantity > 1 ? "s" : ""}
          </p>
        </div>
        {!cancelled && (
          <Button size="sm" variant="danger-soft" isPending={cancelling} onPress={cancel}>
            Annuler
          </Button>
        )}
      </div>
    </Card>
  );
}
