"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, FieldError, Form, Input, Label, NumberField, TextField, buttonVariants, toast } from "@heroui/react";
import { CircleCheckFill } from "@gravity-ui/icons";
import { ApiError, createBooking, type Booking, type Event } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useStoredEmail } from "@/lib/use-stored-email";

const MAX_PER_BOOKING = 10;

export function BookingForm({ event, onBooked }: { event: Event; onBooked: () => void }) {
  const [storedEmail, setStoredEmail] = useStoredEmail();
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  const max = Math.min(MAX_PER_BOOKING, event.availableSeats);
  const emailValue = email ?? storedEmail;

  if (booking) {
    return (
      <Card className="gap-4 p-6">
        <div className="flex items-center gap-3">
          <CircleCheckFill className="size-7 text-success" />
          <div>
            <p className="font-display text-lg font-semibold">Réservation confirmée</p>
            <p className="text-sm text-muted">
              {booking.quantity} place{booking.quantity > 1 ? "s" : ""} · {formatPrice(booking.totalCents)}
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-surface-secondary p-4 text-center">
          <p className="text-xs uppercase tracking-widest text-muted">Référence</p>
          <p className="font-mono text-2xl font-semibold tracking-wider">{booking.reference}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/tickets" className={buttonVariants({ variant: "primary", fullWidth: true })}>
            Voir mes billets
          </Link>
          <Button variant="secondary" fullWidth onPress={() => setBooking(null)}>
            Réserver à nouveau
          </Button>
        </div>
      </Card>
    );
  }

  if (max === 0) {
    return (
      <Card className="p-6">
        <p className="font-display text-lg font-semibold">Complet</p>
        <p className="text-sm text-muted">Toutes les places ont été vendues.</p>
      </Card>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createBooking({
        eventId: event.id,
        customerName: name.trim(),
        customerEmail: emailValue.trim(),
        quantity,
      });
      setStoredEmail(created.customerEmail);
      setBooking(created);
      onBooked();
      toast.success("Vos places sont réservées");
    } catch (err) {
      toast.danger(err instanceof ApiError ? err.message : "La réservation a échoué.");
      if (err instanceof ApiError && err.status === 409) onBooked(); // stock changé entre-temps
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-6">
      <Form onSubmit={submit} className="flex flex-col gap-4">
        <p className="font-display text-lg font-semibold">Réserver</p>
        <TextField isRequired name="name" value={name} onChange={setName} maxLength={120}>
          <Label>Nom complet</Label>
          <Input placeholder="Ada Lovelace" autoComplete="name" />
          <FieldError />
        </TextField>
        <TextField isRequired type="email" name="email" value={emailValue} onChange={setEmail} maxLength={254}>
          <Label>E-mail</Label>
          <Input placeholder="ada@exemple.fr" autoComplete="email" />
          <FieldError />
        </TextField>
        <NumberField minValue={1} maxValue={max} value={quantity} onChange={(v) => setQuantity(Number.isNaN(v) ? 1 : v)}>
          <Label>Nombre de places</Label>
          <NumberField.Group>
            <NumberField.DecrementButton />
            <NumberField.Input />
            <NumberField.IncrementButton />
          </NumberField.Group>
        </NumberField>
        <div className="flex items-center justify-between border-t border-separator pt-4">
          <span className="text-sm text-muted">Total</span>
          <span className="font-display text-xl font-semibold">{formatPrice(event.priceCents * quantity)}</span>
        </div>
        <Button type="submit" variant="primary" size="lg" fullWidth isPending={submitting}>
          Confirmer la réservation
        </Button>
      </Form>
    </Card>
  );
}
