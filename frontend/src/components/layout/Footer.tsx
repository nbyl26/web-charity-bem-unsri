import React from "react";
import Link from "next/link";
import { Heart, Instagram, Mail, MapPin, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-purple-900/10 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Column 1: Brand & Identity */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sosmas-amber text-sosmas-purple-deep">
                <Heart className="h-5 w-5 fill-sosmas-purple-deep" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Sosmas Peduli <span className="text-sosmas-amber">Unsri</span>
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Platform Penggalangan Dana Tanggap Darurat & Program Kemanusiaan
              resmi yang dikelola langsung oleh Departemen Sosial Masyarakat
              (Sosmas) BEM KM Universitas Sriwijaya. Transparan, terverifikasi,
              dan akuntabel.
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs font-medium text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              100% Penyaluran Diaudit Publik & Dilengkapi Bukti Nota
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold tracking-wider text-white uppercase">
              Tautan Cepat
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/#katalog" className="transition hover:text-sosmas-amber">
                  Katalog Bantuan Bencana
                </Link>
              </li>
              <li>
                <Link href="/#doa" className="transition hover:text-sosmas-amber">
                  Dinding Doa Donatur
                </Link>
              </li>
              <li>
                <Link href="/donations/track" className="transition hover:text-sosmas-amber">
                  Lacak Status Donasi
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="transition hover:text-sosmas-amber">
                  Portal Panitia Sosmas
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Base */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold tracking-wider text-white uppercase">
              Kontak Resmi
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Instagram className="h-4 w-4 text-sosmas-amber" />
                <a
                  href="https://instagram.com/sosmas.sriwijaya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white"
                >
                  @sosmas.sriwijaya
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-sosmas-amber" />
                <a
                  href="mailto:departmentsosmas26@gmail.com"
                  className="transition hover:text-white"
                >
                  departmentsosmas26@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-sosmas-amber shrink-0 mt-0.5" />
                <span>Gedung Student Center BEM KM Unsri, Indralaya, Ogan Ilir, Sumatera Selatan</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

