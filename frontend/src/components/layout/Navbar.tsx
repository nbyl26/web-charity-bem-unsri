"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Search, Menu, X, ShieldCheck } from "lucide-react";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-purple-900/10 bg-white/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sosmas-purple to-sosmas-purple-dark text-sosmas-amber shadow-md transition-transform group-hover:scale-105">
            <Heart className="h-6 w-6 fill-sosmas-amber stroke-sosmas-purple-deep" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-sosmas-purple-dark group-hover:text-sosmas-purple">
              Sosmas <span className="text-sosmas-amber-dark">Peduli</span>
            </span>
            <span className="text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              BEM KM Unsri • Tanggap Bencana
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/#katalog"
            className="text-sm font-semibold text-slate-700 transition hover:text-sosmas-purple"
          >
            Program Donasi
          </Link>
          <Link
            href="/#doa"
            className="text-sm font-semibold text-slate-700 transition hover:text-sosmas-purple"
          >
            Dinding Doa
          </Link>
          <Link
            href="/donations/track"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-sosmas-purple"
          >
            <Search className="h-4 w-4 text-sosmas-amber-dark" />
            Lacak Donasi Saya
          </Link>
          <div className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Resmi & Terverifikasi
          </div>
        </nav>

        {/* Desktop CTA Action */}
        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/#katalog"
            className="inline-flex items-center justify-center rounded-xl bg-sosmas-amber px-5 py-2.5 text-sm font-bold text-sosmas-purple-deep shadow-cta transition-all hover:bg-sosmas-amber-hover hover:scale-[1.02] active:scale-[0.98]"
          >
            <Heart className="mr-2 h-4 w-4 fill-sosmas-purple-deep" />
            Berdonasi Sekarang
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label="Buka menu navigasi"
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-5 shadow-xl md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              href="/#katalog"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50"
            >
              Program Donasi
            </Link>
            <Link
              href="/#doa"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50"
            >
              Dinding Doa Donatur
            </Link>
            <Link
              href="/donations/track"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Search className="h-5 w-5 text-sosmas-amber-dark" />
              Lacak Donasi Saya (Link IG)
            </Link>
            <div className="pt-2">
              <Link
                href="/#katalog"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-xl bg-sosmas-amber py-3 text-center font-bold text-sosmas-purple-deep shadow-md"
              >
                <Heart className="mr-2 h-5 w-5 fill-sosmas-purple-deep" />
                Donasi Sekarang
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
