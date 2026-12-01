"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ticket } from "@gravity-ui/icons";

const isProgramme = (pathname: string) => pathname === "/" || pathname.startsWith("/events");

export function Nav({ pathname }: { pathname?: string }) {
  const onTickets = pathname?.startsWith("/tickets");
  return (
    <nav className="flex items-center gap-2 sm:gap-6">
      <Link
        href="/"
        aria-current={pathname && isProgramme(pathname) ? "page" : undefined}
        className="relative text-sm font-medium text-muted transition-colors hover:text-ink aria-[current=page]:text-ink aria-[current=page]:after:absolute aria-[current=page]:after:-bottom-1 aria-[current=page]:after:left-0 aria-[current=page]:after:h-px aria-[current=page]:after:w-full aria-[current=page]:after:bg-ink"
      >
        Programme
      </Link>
      <Link
        href="/tickets"
        aria-current={onTickets ? "page" : undefined}
        className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-transform hover:-translate-y-px aria-[current=page]:bg-signal aria-[current=page]:text-white"
      >
        <Ticket className="size-4" />
        Mes billets
      </Link>
    </nav>
  );
}

export function ActiveNav() {
  return <Nav pathname={usePathname()} />;
}
