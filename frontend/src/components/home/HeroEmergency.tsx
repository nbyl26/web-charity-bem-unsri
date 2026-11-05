"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Heart, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import type { CampaignListItem } from "@/types";
import { formatRupiah, calculatePercentage } from "@/lib/utils";

interface HeroEmergencyProps {
  emergencyCampaign?: CampaignListItem | null;
}

export function HeroEmergency({ emergencyCampaign }: HeroEmergencyProps) {
  const [heroImg, setHeroImg] = useState(
    emergencyCampaign?.banner_image_url ||
      "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800"
  );
  if (emergencyCampaign) {
    const percentage = calculatePercentage(
      emergencyCampaign.collected_amount,
      emergencyCampaign.target_amount
    );

    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-sosmas-purple-deep via-sosmas-purple to-slate-900 py-16 text-white sm:py-24">
        {/* Subtle decorative circles */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 h-96 w-96 rounded-full bg-sosmas-amber/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-24 -mb-24 h-96 w-96 rounded-full bg-sosmas-maroon/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Content */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-sosmas-maroon/80 px-4 py-1.5 text-xs font-bold text-red-100 backdrop-blur-md shadow-lg">
                <AlertCircle className="h-4 w-4 animate-bounce text-sosmas-amber" />
                TANGGAP DARURAT BENCANA • SOSMAS BEM UNSRI
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
                {emergencyCampaign.title}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {emergencyCampaign.summary}
              </p>

              {/* Progress Box in Hero */}
              <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200">Dana Terkumpul</span>
                  <span className="font-extrabold text-sosmas-amber">{percentage}% Terpenuhi</span>
                </div>
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sosmas-amber to-amber-400 transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-xl font-bold text-white sm:text-2xl">
                    {formatRupiah(emergencyCampaign.collected_amount)}
                  </span>
                  <span className="text-slate-300">
                    Target: {formatRupiah(emergencyCampaign.target_amount)}
                  </span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={`/campaigns/${emergencyCampaign.slug}`}
                  className="inline-flex items-center justify-center rounded-xl bg-sosmas-amber px-7 py-3.5 text-base font-bold text-sosmas-purple-deep shadow-cta transition-all hover:bg-sosmas-amber-hover hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Heart className="mr-2 h-5 w-5 fill-sosmas-purple-deep" />
                  Salurkan Bantuan Sekarang
                </Link>
                <Link
                  href={`/campaigns/${emergencyCampaign.slug}`}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Lihat Cerita & Kuitansi
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-2xl backdrop-blur-md">
                <img
                  src={heroImg}
                  alt={emergencyCampaign.title}
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                  onError={() => {
                    setHeroImg("https://images.unsplash.com/photo-1547082299-de196ea013d6?w=800");
                  }}
                />
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="flex items-center gap-1.5 font-medium text-emerald-400">
                      <ShieldCheck className="h-4 w-4" /> Tim Relawan Aktif di Lokasi
                    </span>
                    <span>{emergencyCampaign.donor_count} Jiwa Telah Membantu</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Fallback Hero if no active emergency
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-sosmas-purple-deep via-sosmas-purple to-slate-900 py-20 text-white sm:py-28">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-sosmas-amber/20 px-4 py-1.5 text-xs font-bold text-sosmas-amber backdrop-blur-md">
          <Sparkles className="h-4 w-4" />
          KOLABORASI KEBAIKAN MAHASISWA SRIWIJAYA
        </div>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Uluran Tangan Kita, <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sosmas-amber to-amber-300">
            Harapan untuk Saudara Kita
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Platform resmi galang dana tanggap darurat bencana & program sosial kemanusiaan
          Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya. Transparan, terverifikasi,
          dan amanah.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a
            href="#katalog"
            className="inline-flex items-center justify-center rounded-xl bg-sosmas-amber px-8 py-3.5 text-base font-bold text-sosmas-purple-deep shadow-cta transition-all hover:bg-sosmas-amber-hover hover:scale-[1.02]"
          >
            <Heart className="mr-2 h-5 w-5 fill-sosmas-purple-deep" />
            Pilih Program Bantuan
          </a>
          <Link
            href="/donations/track"
            className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
          >
            Lacak Donasi Saya
          </Link>
        </div>
      </div>
    </section>
  );
}
