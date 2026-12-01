import { Suspense } from "react";
import { EventDetails, EventDetailsSkeleton } from "@/components/EventDetails";

export default function EventPage() {
  // L'identifiant de l'URL n'est connu qu'à la requête : la page statique affiche le squelette,
  // puis les détails arrivent en streaming.
  return (
    <Suspense fallback={<div className="pt-16"><EventDetailsSkeleton /></div>}>
      <EventDetails />
    </Suspense>
  );
}
