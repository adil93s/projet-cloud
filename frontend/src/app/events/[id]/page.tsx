import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventDetail } from "./event-detail";

async function EventDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <EventDetail id={id} />;
}

export default function EventPage(props: PageProps<"/events/[id]">) {
  return (
    <Suspense>
      <EventDetailRoute params={props.params} />
    </Suspense>
  );
}
