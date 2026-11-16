"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CampaignListItem } from "@/types";
import { formatRupiah, calculatePercentage, getCategoryLabel } from "@/lib/utils";
import { SongketStar, SongketBand } from "@/components/brand/Songket";

interface HeroEmergencyProps {
  emergencyCampaign?: CampaignListItem | null;
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1200";

export function HeroEmergency({ emergencyCampaign }: HeroEmergencyProps) {
  const [heroImg, setHeroImg] = useState(
    emergencyCampaign?.banner_image_url || FALLBACK_IMG
  );

  return (
    <section className="relative overflow-hidden bg-sosmas-purple-deep text-sosmas-cream">
      {/* Ornamen songket besar */}
      <SongketStar
        className="animate-spin-slow pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-[0.08]"
        withAccents={false}
      />
      <SongketStar
        className="pointer-events-none absolute -bottom-10 left-[38%] hidden h-40 w-40 opacity-[0.06] lg:block"
        withAccents={false}
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        {emergencyCampaign ? (
          <EmergencyContent
            campaign={emergencyCampaign}
            heroImg={heroImg}
            onImgError={() => setHeroImg(FALLBACK_IMG)}
          />
        ) : (
          <DefaultContent />
        )}
      </div>

      <SongketBand background="#790000" color="#FFBD36" />
    </section>
  );
}

function EmergencyContent({
  campaign,
  heroImg,
  onImgError,
}: {
  campaign: CampaignListItem;
  heroImg: string;
  onImgError: () => void;
}) {
  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="inline-flex items-center gap-2 rounded-md bg-sosmas-maroon px-3 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sosmas-amber opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sosmas-amber" />
          </span>
          <span className="eyebrow text-sosmas-cream">
            {campaign.is_emergency ? "Tanggap Darurat" : getCategoryLabel(campaign.category)}
          </span>
        </div>

        <p className="subhead mt-6 text-3xl text-sosmas-amber sm:text-4xl">
          Mari ulurkan tangan,
        </p>
        <h1 className="headline mt-2 text-5xl text-sosmas-cream sm:text-6xl lg:text-7xl">
          {campaign.title}
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-sosmas-cream/75">
          {campaign.summary}
        </p>

        {/* Progress */}
        <div className="mt-8 max-w-xl">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow text-sosmas-cream/50">Terkumpul</p>
              <p className="headline mt-1 text-4xl text-sosmas-amber">
                {formatRupiah(campaign.collected_amount)}
              </p>
            </div>
            <p className="headline text-4xl text-sosmas-cream">{percentage}%</p>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-sm bg-sosmas-cream/15">
            <div
              className="h-full bg-sosmas-amber transition-all duration-700"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs text-sosmas-cream/60">
            <span>Target {formatRupiah(campaign.target_amount)}</span>
            <span>
              {campaign.donor_count.toLocaleString("id-ID")} donatur ·{" "}
              {campaign.days_left > 0 ? `${campaign.days_left} hari lagi` : "Selesai"}
            </span>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link href={`/campaigns/${campaign.slug}`} className="btn-primary px-8 py-4 text-base">
            Salurkan Bantuan
          </Link>
          <Link href={`/campaigns/${campaign.slug}`} className="btn-ghost-light py-4">
            Cerita &amp; Laporan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Foto dengan bingkai blok amber */}
      <div className="lg:col-span-5">
        <div className="relative mx-auto max-w-md lg:max-w-none">
          <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-xl bg-sosmas-amber" />
          <div className="relative overflow-hidden rounded-xl border-2 border-sosmas-amber">
            <img
              src={heroImg}
              alt={campaign.title}
              className="aspect-[4/5] w-full object-cover"
              onError={onImgError}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16">
              <p className="subhead text-2xl text-sosmas-amber">Dokumentasi Lapangan</p>
              <p className="text-xs text-sosmas-cream/80">
                Relawan Sosmas BEM KM Unsri di lokasi terdampak
              </p>
            </div>
          </div>
          <SongketStar className="absolute -left-6 -top-6 h-14 w-14" />
        </div>
      </div>
    </div>
  );
}

function DefaultContent() {
  return (
    <div className="max-w-3xl">
      <p className="subhead text-3xl text-sosmas-amber sm:text-4xl">Bergerak bersama,</p>
      <h1 className="headline mt-2 text-6xl text-sosmas-cream sm:text-7xl">
        Peduli Sesama
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-sosmas-cream/75">
        Platform galang dana resmi Departemen Sosial Masyarakat BEM KM
        Universitas Sriwijaya untuk tanggap bencana dan program kemanusiaan.
      </p>
      <div className="mt-10">
        <Link href="#katalog" className="btn-primary px-8 py-4 text-base">
          Lihat Program
        </Link>
      </div>
    </div>
  );
}
