import { Suspense } from "react";
import Link from "next/link";
import { Ticket } from "@gravity-ui/icons";
import { ActiveNav, Nav } from "./Nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-separator bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-foreground text-background">
            <Ticket className="size-4" />
          </span>
          Billetterie
        </Link>
        {/* Sur une URL dynamique (/events/[id]) le chemin n'est connu qu'à la requête. */}
        <Suspense fallback={<Nav />}>
          <ActiveNav />
        </Suspense>
      </div>
    </header>
  );
}
