import type { Metadata } from "next";
import { Suspense } from "react";
import { MyTickets } from "./my-tickets";

export const metadata: Metadata = { title: "Mes billets — Billetterie" };

export default function TicketsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold">Mes billets</h1>
      <p className="mt-2 mb-8 text-muted">Retrouvez et gérez vos réservations à partir de votre adresse e-mail.</p>
      <Suspense>
        <MyTickets />
      </Suspense>
    </div>
  );
}
