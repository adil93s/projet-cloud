import type { Metadata } from "next";
import { TicketList } from "@/components/TicketList";

export const metadata: Metadata = { title: "Mes billets" };

export default function TicketsPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 pt-12 sm:px-8 sm:pt-16">
      <div>
        <h1 className="font-poster text-[clamp(3.5rem,10vw,7rem)]">
          Mes billets<span className="text-signal">.</span>
        </h1>
        <p className="mt-3 font-serif text-2xl italic text-muted">Tout ce que vous avez réservé, au même endroit.</p>
      </div>
      <TicketList />
    </div>
  );
}
