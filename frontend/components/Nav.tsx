"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Événements" },
  { href: "/tickets", label: "Mes billets" },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" || pathname.startsWith("/events") : pathname.startsWith(href);

export function Nav({ pathname }: { pathname?: string }) {
  return (
    <nav className="flex items-center gap-1">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname && isActive(pathname, href) ? "page" : undefined}
          className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground aria-[current=page]:bg-default aria-[current=page]:text-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function ActiveNav() {
  return <Nav pathname={usePathname()} />;
}
