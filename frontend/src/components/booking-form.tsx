"use client";

import { Alert, Button, Description, FieldError, Form, Input, Label, NumberField, TextField, toast } from "@heroui/react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { api, ApiError, type Booking, type EventItem } from "@/lib/api";
import { formatPrice } from "@/lib/format";

const MAX_PER_BOOKING = 10;

export function BookingForm({ event, onBooked }: { event: EventItem; onBooked: (b: Booking) => void }) {
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);

  const max = Math.min(MAX_PER_BOOKING, event.availableSeats);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const created = await api.book({ eventId: event.id, quantity, customerName: name, customerEmail: email });
      setBooking(created);
      onBooked(created);
      toast.success("Réservation confirmée", { description: `Référence ${created.reference}` });
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Erreur inattendue"));
    } finally {
      setPending(false);
    }
  }

  if (booking) {
    return (
      <Alert status="success">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>C&apos;est réservé !</Alert.Title>
          <Alert.Description>
            {booking.quantity} place(s) pour {formatPrice(booking.totalPrice)}. Votre référence :{" "}
            <strong className="font-mono">{booking.reference}</strong>.{" "}
            <Link className="font-semibold underline" href={`/tickets?email=${encodeURIComponent(booking.customerEmail)}`}>
              Voir mes billets
            </Link>
          </Alert.Description>
        </Alert.Content>
      </Alert>
    );
  }

  if (event.soldOut) {
    return (
      <Alert status="danger">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>Complet</Alert.Title>
          <Alert.Description>Toutes les places ont été vendues pour cet événement.</Alert.Description>
        </Alert.Content>
      </Alert>
    );
  }

  return (
    <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <NumberField
        isRequired
        minValue={1}
        maxValue={max}
        value={quantity}
        onChange={(v) => setQuantity(v ?? 1)}
        name="quantity"
        fullWidth
      >
        <Label>Nombre de places</Label>
        <NumberField.Group>
          <NumberField.DecrementButton />
          <NumberField.Input />
          <NumberField.IncrementButton />
        </NumberField.Group>
        <Description>{max} maximum par réservation</Description>
      </NumberField>

      <TextField isRequired name="name" value={name} onChange={setName} fullWidth>
        <Label>Nom complet</Label>
        <Input placeholder="Ada Lovelace" autoComplete="name" />
        <FieldError>Indiquez votre nom</FieldError>
      </TextField>

      <TextField isRequired type="email" name="email" value={email} onChange={setEmail} fullWidth>
        <Label>Adresse e-mail</Label>
        <Input placeholder="ada@example.org" autoComplete="email" />
        <Description>Elle vous permettra de retrouver vos billets.</Description>
        <FieldError>Adresse e-mail invalide</FieldError>
      </TextField>

      {error && (
        <Alert status={error.status === 503 ? "warning" : "danger"}>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>
              {error.status === 409
                ? "Plus assez de places"
                : error.status === 503
                  ? "Service momentanément indisponible"
                  : "La réservation a échoué"}
            </Alert.Title>
            <Alert.Description>{error.message}</Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      <div className="flex items-center justify-between rounded-xl bg-surface-secondary px-4 py-3">
        <span className="text-sm text-muted">Total</span>
        <span className="font-display text-2xl font-bold">{formatPrice(event.price * quantity)}</span>
      </div>

      <Button type="submit" size="lg" fullWidth isPending={pending}>
        {pending ? "Réservation…" : "Réserver"}
      </Button>
    </Form>
  );
}
