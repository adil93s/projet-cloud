import type { Metadata } from "next";
import { TicketList } from "@/components/TicketList";

export const metadata: Metadata = { title: "Mes billets" };

export default function TicketsPage() {
  return (
    <div className="flex flex-col gap-8 pt-10 sm:pt-16">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Mes billets</h1>
        <p className="text-muted">Retrouvez et annulez vos réservations.</p>
      </div>
      <TicketList />
    </div>
  );
}
