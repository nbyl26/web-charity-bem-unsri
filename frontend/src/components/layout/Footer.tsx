"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Instagram, Mail, MapPin } from "lucide-react";
import { SongketBand } from "@/components/brand/Songket";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-black text-sosmas-cream/70">
      <SongketBand background="#3D0066" color="#FFBD36" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Identitas */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              {/* Logo asli berlatar hitam menyatu dengan footer */}
              <Image
                src="/brand/logo-sosmas.jpg"
                alt="Logo Sosmas BEM KM Unsri"
                width={96}
                height={96}
                className="h-24 w-24 object-cover"
              />
              <div>
                <p className="headline text-4xl text-sosmas-cream">Sosmas</p>
                <p className="subhead -mt-1 text-3xl text-sosmas-amber">Peduli</p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed">
              Platform penggalangan dana tanggap darurat &amp; program kemanusiaan
              resmi Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya.
              Setiap penyaluran dilaporkan beserta bukti nota.
            </p>
          </div>

          {/* Tautan */}
          <div className="md:col-span-3">
            <h4 className="eyebrow text-sosmas-amber">Jelajahi</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/#katalog", label: "Program Donasi" },
                { href: "/#dokumentasi", label: "Dokumentasi Kegiatan" },
                { href: "/#doa", label: "Dinding Doa" },
                { href: "/donations/track", label: "Lacak Donasi Saya" },
                { href: "/admin/login", label: "Portal Panitia" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-sosmas-amber">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div className="md:col-span-4">
            <h4 className="eyebrow text-sosmas-amber">Kontak Resmi</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Instagram className="h-4 w-4 text-sosmas-amber" />
                <a
                  href="https://instagram.com/sosmas.sriwijaya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-sosmas-cream"
                >
                  @sosmas.sriwijaya
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-sosmas-amber" />
                <a
                  href="mailto:departmentsosmas26@gmail.com"
                  className="transition hover:text-sosmas-cream"
                >
                  departmentsosmas26@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sosmas-amber" />
                <span>
                  Gedung Student Center BEM KM Unsri, Indralaya, Ogan Ilir,
                  Sumatera Selatan
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-sosmas-cream/10 pt-6 text-xs text-sosmas-cream/40 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Departemen Sosmas BEM KM Universitas Sriwijaya</p>
          <p className="subhead text-base text-sosmas-cream/50">Bergerak bersama, peduli sesama.</p>
        </div>
      </div>
    </footer>
  );
}
