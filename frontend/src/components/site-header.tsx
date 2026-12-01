import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 text-white backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-accent text-sm">
            🎟
          </span>
          Billetterie
        </Link>
        <div className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link href="/#evenements" className="rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white">
            Événements
          </Link>
          <Link href="/tickets" className="rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white">
            Mes billets
          </Link>
        </div>
      </nav>
    </header>
  );
}
