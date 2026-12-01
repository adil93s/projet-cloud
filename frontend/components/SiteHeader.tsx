import { Suspense } from "react";
import Link from "next/link";
import { ActiveNav, Nav } from "./Nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="font-display text-[26px] font-extrabold tracking-tight [font-variation-settings:'wdth'_80]">
          billetterie<span className="text-signal">.</span>
        </Link>
        {/* Sur une URL dynamique (/events/[id]) le chemin n'est connu qu'à la requête. */}
        <Suspense fallback={<Nav />}>
          <ActiveNav />
        </Suspense>
      </div>
    </header>
  );
}
