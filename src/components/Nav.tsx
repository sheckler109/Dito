"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/organizacion", label: "Organización" },
  { href: "/finanzas", label: "Finanzas" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper">
      <div className="mx-auto flex w-full max-w-4xl items-center gap-6 px-6 py-3">
        <Link
          href="/organizacion"
          className="text-sm font-semibold tracking-tight text-ink"
        >
          DITO
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-canvas font-medium text-ink"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
