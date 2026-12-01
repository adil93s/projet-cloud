"use client";

import { useState } from "react";
import useSWR from "swr";
import { EmptyState, Tabs, type Key } from "@heroui/react";
import { CATEGORIES, eventsUrl, fetcher, type Category, type Event } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/format";
import { EventCard, EventCardSkeleton } from "./EventCard";
import { ErrorAlert } from "./ErrorAlert";

const ALL = "ALL";

export function EventCatalog() {
  const [category, setCategory] = useState<Category | typeof ALL>(ALL);
  const { data, error, isLoading, mutate } = useSWR<Event[]>(
    eventsUrl(category === ALL ? undefined : category),
    fetcher,
  );

  return (
    <section className="flex flex-col gap-6">
      <Tabs selectedKey={category} onSelectionChange={(key: Key) => setCategory(key as Category | typeof ALL)}>
        <Tabs.ListContainer className="overflow-x-auto">
          <Tabs.List aria-label="Catégorie" className="w-fit">
            {[ALL, ...CATEGORIES].map((id) => (
              <Tabs.Tab key={id} id={id} className="whitespace-nowrap px-4">
                {id === ALL ? "Tout" : CATEGORY_LABELS[id as Category]}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {error ? (
        <ErrorAlert title="Le catalogue ne répond pas" error={error} onRetry={() => mutate()} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading || !data
            ? Array.from({ length: 6 }, (_, i) => <EventCardSkeleton key={i} />)
            : data.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}

      {data?.length === 0 && (
        <EmptyState className="py-16 text-center text-muted">Aucun événement dans cette catégorie pour le moment.</EmptyState>
      )}
    </section>
  );
}
