"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/Logo";

const NAV_LINKS = [
  { href: "/#katalog", label: "Program" },
  { href: "/#dokumentasi", label: "Dokumentasi" },
  { href: "/#doa", label: "Dinding Doa" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Panel admin punya layout & sidebar sendiri
  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-sosmas-purple-deep bg-sosmas-cream">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Beranda Sosmas Peduli">
          <LogoMark size={46} />
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-bold uppercase tracking-wide text-sosmas-ink/80 transition hover:text-sosmas-maroon"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/donations/track"
            className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-sosmas-ink/80 transition hover:text-sosmas-maroon"
          >
            <Search className="h-4 w-4" />
            Lacak Donasi
          </Link>
        </nav>

        <div className="hidden md:block">
          <Link href="/#katalog" className="btn-primary py-2.5">
            Donasi Sekarang
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg border-2 border-sosmas-purple-deep p-2 text-sosmas-purple-deep md:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t-2 border-sosmas-purple-deep bg-sosmas-purple-deep px-4 pb-6 pt-4 md:hidden">
          <div className="flex flex-col">
            {[...NAV_LINKS, { href: "/donations/track", label: "Lacak Donasi Saya" }].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="headline border-b border-sosmas-cream/10 py-3 text-2xl text-sosmas-cream hover:text-sosmas-amber"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/#katalog"
              onClick={() => setOpen(false)}
              className="btn-primary mt-5 w-full shadow-none"
            >
              Donasi Sekarang
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
