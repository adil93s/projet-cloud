import { EventCatalog } from "@/components/EventCatalog";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10 pt-10 sm:pt-16">
      <div className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Vos prochaines sorties</h1>
        <p className="text-lg text-muted">
          Concerts, théâtre, sport et conférences. Choisissez un événement, réservez vos places, retrouvez vos billets
          à tout moment.
        </p>
      </div>
      <EventCatalog />
    </div>
  );
}
