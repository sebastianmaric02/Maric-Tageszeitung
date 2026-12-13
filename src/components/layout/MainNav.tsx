"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Archive, Menu, X } from "lucide-react";
import { RESSORTS } from "@/lib/ressorts";
import { cn } from "@/lib/format";

const NAV_ITEMS = [{ href: "/", label: "Startseite" }, { href: "/kurz", label: "Kurz erklärt" }, ...RESSORTS.map((r) => ({ href: `/${r.slug}`, label: r.name }))];

export function MainNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav aria-label="Hauptnavigation" className="border-y border-ink">
      {/* Desktop / Tablet */}
      <ul className="no-scrollbar hidden items-center justify-center gap-0 overflow-x-auto xl:flex">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "relative block whitespace-nowrap px-3 py-3 font-sans text-[13px] font-medium tracking-wide text-graphite transition-colors hover:text-accent",
                isActive(item.href) &&
                  "text-accent after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-accent",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
        <li className="ml-2 border-l border-rule pl-2">
          <Link
            href="/archiv"
            aria-current={isActive("/archiv") ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap px-3 py-3 font-sans text-[13px] font-medium text-graphite hover:text-accent",
              isActive("/archiv") && "text-accent",
            )}
          >
            <Archive className="h-4 w-4" aria-hidden />
            Archiv
          </Link>
        </li>
      </ul>

      {/* Smartphone */}
      <div className="flex items-center justify-between xl:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex items-center gap-2 py-3 font-sans text-sm font-medium text-ink"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          Ressorts
        </button>
        <Link href="/archiv" className="flex items-center gap-1.5 py-3 font-sans text-sm font-medium text-graphite">
          <Archive className="h-4 w-4" aria-hidden />
          Archiv
        </Link>
      </div>
      {open && (
        <ul id="mobile-menu" className="grid grid-cols-2 gap-x-6 border-t border-rule pb-2 sm:grid-cols-3 xl:hidden">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "block border-b border-rule/60 py-3 pr-2 font-serif text-[17px] text-ink",
                  isActive(item.href) && "font-semibold text-accent",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
