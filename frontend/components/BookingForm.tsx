"use client";

import { useState } from "react";
import { Button, FieldError, Form, Input, Label, NumberField, TextField, toast } from "@heroui/react";
import { ApiError, createBooking, type Booking, type Event } from "@/lib/api";
import { availability, formatPrice, formatTotal } from "@/lib/format";
import { useStoredEmail } from "@/lib/use-stored-email";

const MAX_PER_BOOKING = 10;

type Props = {
  event: Event;
  onBooked: (booking: Booking) => void;
  onStockChanged: () => void;
};

export function BookingForm({ event, onBooked, onStockChanged }: Props) {
  const [storedEmail, setStoredEmail] = useStoredEmail();
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const max = Math.min(MAX_PER_BOOKING, event.availableSeats);
  const emailValue = email ?? storedEmail;
  const seats = availability(event.availableSeats, event.totalSeats);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const booking = await createBooking({
        eventId: event.id,
        customerName: name.trim(),
        customerEmail: emailValue.trim(),
        quantity,
      });
      setStoredEmail(booking.customerEmail);
      toast.success(`Billet ${booking.reference} réservé`);
      onBooked(booking);
    } catch (err) {
      toast.danger(err instanceof ApiError ? err.message : "La réservation a échoué.");
      if (err instanceof ApiError && err.status === 409) onStockChanged(); // stock changé entre-temps
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-end justify-between gap-4 border-b border-dashed border-line pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">La place</p>
          <p className="font-poster text-6xl">{formatPrice(event.priceCents)}</p>
        </div>
        <p className={`flex items-center gap-2 pb-1 text-sm font-medium ${seats.tone === "ok" ? "text-muted" : "text-signal"}`}>
          <span className={`size-2 rounded-full ${seats.tone === "ok" ? "bg-success" : "animate-pulse bg-signal"}`} />
          {seats.label}
        </p>
      </div>

      {max === 0 ? (
        <div className="py-8 text-center">
          <p className="font-poster text-5xl">Complet</p>
          <p className="mt-2 font-serif text-xl italic text-muted">Toutes les places ont trouvé preneur.</p>
        </div>
      ) : (
        <Form onSubmit={submit} className="flex flex-col gap-5 pt-6">
          <TextField isRequired name="name" value={name} onChange={setName} maxLength={120}>
            <Label>Nom sur le billet</Label>
            <Input placeholder="Ada Lovelace" autoComplete="name" />
            <FieldError />
          </TextField>
          <TextField isRequired type="email" name="email" value={emailValue} onChange={setEmail} maxLength={254}>
            <Label>E-mail</Label>
            <Input placeholder="ada@exemple.fr" autoComplete="email" />
            <FieldError />
          </TextField>
          <NumberField
            minValue={1}
            maxValue={max}
            value={quantity}
            onChange={(v) => setQuantity(Number.isNaN(v) ? 1 : v)}
          >
            <Label>Nombre de places</Label>
            <NumberField.Group>
              <NumberField.DecrementButton />
              <NumberField.Input />
              <NumberField.IncrementButton />
            </NumberField.Group>
          </NumberField>
          <div className="flex items-baseline justify-between border-t border-dashed border-line pt-5">
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted">Total</span>
            <span className="font-display text-3xl font-semibold">{formatTotal(event.priceCents * quantity)}</span>
          </div>
          <Button type="submit" variant="primary" size="lg" fullWidth isPending={submitting} className="h-14 text-base">
            Réserver {quantity > 1 ? `${quantity} places` : "ma place"}
          </Button>
        </Form>
      )}
    </div>
  );
}
