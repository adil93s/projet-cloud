"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Button, Form, Input, Label, Skeleton, TextField, buttonVariants, toast } from "@heroui/react";
import { ApiError, bookingsUrl, cancelBooking, fetcher, type Booking } from "@/lib/api";
import { useStoredEmail } from "@/lib/use-stored-email";
import { ErrorAlert } from "./ErrorAlert";
import { Ticket } from "./Ticket";

export function TicketList() {
  const [email, setEmail] = useStoredEmail();
  const [draft, setDraft] = useState<string | null>(null);
  const { data, error, isLoading, mutate } = useSWR<Booking[]>(email ? bookingsUrl(email) : null, fetcher);
  const active = data?.filter((b) => b.status === "CONFIRMED").length ?? 0;

  return (
    <div className="flex flex-col gap-10">
      <Form
        className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5 sm:flex-row sm:items-end"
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
        <Button type="submit" variant="primary" size="lg">
          Retrouver mes billets
        </Button>
      </Form>

      {error ? (
        <ErrorAlert title="Impossible de charger vos billets" error={error} onRetry={() => mutate()} />
      ) : isLoading ? (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : data?.length === 0 ? (
        <div className="flex flex-col items-center gap-5 py-16 text-center">
          <p className="font-serif text-3xl italic text-muted">Aucun billet pour {email}… pour l&apos;instant.</p>
          <Link href="/" className={buttonVariants({ variant: "primary", size: "lg" })}>
            Voir le programme
          </Link>
        </div>
      ) : data ? (
        <section className="flex flex-col gap-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {active} billet{active > 1 ? "s" : ""} actif{active > 1 ? "s" : ""} · {data.length - active} annulé
            {data.length - active > 1 ? "s" : ""}
          </p>
          {data.map((booking) => (
            <Ticket
              key={booking.reference}
              booking={booking}
              footer={booking.status === "CONFIRMED" && <CancelButton booking={booking} onDone={() => mutate()} />}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function CancelButton({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      size="sm"
      variant="ghost"
      isPending={pending}
      className="self-end text-muted hover:text-signal"
      onPress={async () => {
        setPending(true);
        try {
          await cancelBooking(booking.reference);
          toast.success("Réservation annulée, les places sont remises en vente");
          onDone();
        } catch (err) {
          toast.danger(err instanceof ApiError ? err.message : "L'annulation a échoué.");
        } finally {
          setPending(false);
        }
      }}
    >
      Annuler cette réservation
    </Button>
  );
}
