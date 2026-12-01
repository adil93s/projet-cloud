"use client";

import { Alert, Button, Form, Input, Label, Skeleton, TextField, toast } from "@heroui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { TicketCard } from "@/components/ticket-card";
import { api, type Booking } from "@/lib/api";

export function MyTickets() {
  const params = useSearchParams();
  // Adresse transmise par le lien "Voir mes billets" après une réservation
  const initialEmail = params.get("email") ?? "";
  const [email, setEmail] = useState(initialEmail);
  const [searched, setSearched] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(initialEmail !== "");
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const show = (value: string, result: Booking[]) => {
    setBookings(result);
    setSearched(value);
    setLoading(false);
  };
  const fail = (e: unknown) => {
    setError(e instanceof Error ? e.message : "Erreur inattendue");
    setLoading(false);
  };

  useEffect(() => {
    if (!initialEmail) return;
    let active = true;
    api.bookingsByEmail(initialEmail).then(
      (result) => active && show(initialEmail, result),
      (e) => active && fail(e),
    );
    return () => {
      active = false;
    };
  }, [initialEmail]);

  async function search(value: string) {
    setLoading(true);
    setError(null);
    try {
      show(value, await api.bookingsByEmail(value));
    } catch (e) {
      fail(e);
    }
  }

  async function onCancel(booking: Booking) {
    setCancelling(booking.reference);
    try {
      const updated = await api.cancel(booking.reference);
      setBookings((list) => list?.map((b) => (b.reference === updated.reference ? updated : b)) ?? null);
      toast("Réservation annulée", { description: "Les places ont été remises en vente." });
    } catch (e) {
      toast.danger("Annulation impossible", { description: e instanceof Error ? e.message : undefined });
    } finally {
      setCancelling(null);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void search(email.trim());
  }

  return (
    <div className="space-y-8">
      <Form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextField isRequired type="email" value={email} onChange={setEmail} className="flex-1" fullWidth>
          <Label>Adresse e-mail utilisée lors de la réservation</Label>
          <Input placeholder="ada@example.org" autoComplete="email" />
        </TextField>
        <Button type="submit" isPending={loading}>
          Rechercher
        </Button>
      </Form>

      {error && (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Recherche impossible</Alert.Title>
            <Alert.Description>{error}</Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {loading && !bookings && (
        <div className="space-y-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      )}

      {bookings && searched && (
        <section aria-live="polite" className="space-y-4">
          <p className="text-sm text-muted">
            {bookings.length === 0
              ? `Aucune réservation pour ${searched}.`
              : `${bookings.length} réservation(s) pour ${searched}`}
          </p>
          {bookings.length === 0 && (
            <Link href="/" className="font-semibold text-accent underline">
              Découvrir les événements
            </Link>
          )}
          {bookings.map((b) => (
            <TicketCard key={b.reference} booking={b} onCancel={onCancel} cancelling={cancelling === b.reference} />
          ))}
        </section>
      )}
    </div>
  );
}
