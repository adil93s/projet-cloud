"use client";

import { Alert, Button, Skeleton, ToggleButton, ToggleButtonGroup } from "@heroui/react";
import type { Key } from "react";
import { useEffect, useState } from "react";
import { EventCard } from "@/components/event-card";
import { api, type EventCategory, type EventItem } from "@/lib/api";
import { categoryLabels } from "@/lib/format";

const ALL = "ALL";
const filters: (EventCategory | typeof ALL)[] = [ALL, "CONCERT", "THEATRE", "SPORT", "FESTIVAL", "CONFERENCE"];

export function EventCatalog() {
  const [category, setCategory] = useState<EventCategory | typeof ALL>(ALL);
  const [attempt, setAttempt] = useState(0);
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Chargement à chaque changement de filtre (ou nouvelle tentative) ; les réponses
  // d'une requête devenue obsolète sont ignorées.
  useEffect(() => {
    let active = true;
    api.events(category === ALL ? undefined : category).then(
      (data) => active && setEvents(data),
      (e: Error) => active && setError(e.message),
    );
    return () => {
      active = false;
    };
  }, [category, attempt]);

  const reset = () => {
    setEvents(null);
    setError(null);
  };

  const onSelectionChange = (keys: Set<Key>) => {
    const [first] = keys;
    if (first && first !== category) {
      reset();
      setCategory(first as EventCategory | typeof ALL);
    }
  };

  const retry = () => {
    reset();
    setAttempt((n) => n + 1);
  };

  return (
    <section id="evenements" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold">À l&apos;affiche</h2>
          <p className="text-muted">Les prochains événements, triés par date.</p>
        </div>
        <div className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          <ToggleButtonGroup
            aria-label="Filtrer par catégorie"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[category]}
            onSelectionChange={onSelectionChange}
            size="sm"
          >
            {filters.map((f, i) => (
              <ToggleButton key={f} id={f}>
                {i > 0 && <ToggleButtonGroup.Separator />}
                {f === ALL ? "Tout" : categoryLabels[f]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
      </div>

      {error && (
        <Alert status="danger" className="mb-6">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Le catalogue n&apos;a pas pu être chargé</Alert.Title>
            <Alert.Description>{error}</Alert.Description>
          </Alert.Content>
          <Button size="sm" variant="danger-soft" onPress={retry}>
            Réessayer
          </Button>
        </Alert>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events === null && !error &&
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="space-y-3 rounded-2xl bg-surface p-0 shadow-sm">
              <Skeleton className="h-36 rounded-t-2xl" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
                <Skeleton className="h-2 w-full rounded" />
              </div>
            </div>
          ))}
        {events?.map((event) => <EventCard key={event.id} event={event} />)}
      </div>

      {events?.length === 0 && (
        <p className="rounded-2xl border border-dashed border-black/10 p-10 text-center text-muted">
          Aucun événement à venir dans cette catégorie.
        </p>
      )}
    </section>
  );
}
