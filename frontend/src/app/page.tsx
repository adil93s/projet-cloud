import { EventCatalog } from "@/components/event-catalog";

export default function HomePage() {
  return (
    <>
      <section className="hero text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-gold uppercase">
              <span className="size-1.5 rounded-full bg-gold" /> Saison 2026 – 2027
            </p>
            <h1 className="font-display text-4xl leading-[1.05] font-extrabold sm:text-6xl">
              Vos soirées commencent <span className="text-accent">ici</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Concerts, théâtre, sport et festivals : réservez vos places en quelques secondes, retrouvez vos billets
              avec votre seule adresse e-mail.
            </p>
            <a
              href="#evenements"
              className="mt-8 inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-foreground shadow-lg shadow-accent/30 transition hover:brightness-110"
            >
              Voir les événements
            </a>
          </div>
          <dl className="grid grid-cols-2 gap-3 self-end">
            {[
              ["Réservation", "instantanée"],
              ["Paiement", "sur place"],
              ["Annulation", "en un clic"],
              ["Vos billets", "via votre e-mail"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <dt className="text-xs tracking-wide text-white/60 uppercase">{k}</dt>
                <dd className="font-display text-lg font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <EventCatalog />
    </>
  );
}
