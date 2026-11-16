"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CampaignListItem } from "@/types";
import { formatRupiah, calculatePercentage, getCategoryLabel } from "@/lib/utils";

interface CampaignCardProps {
  campaign: CampaignListItem;
}

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800";

export function CampaignCard({ campaign }: CampaignCardProps) {
  const [imgSrc, setImgSrc] = useState(campaign.banner_image_url || FALLBACK_IMG);
  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  return (
    <Link
      href={`/campaigns/${campaign.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-white transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-cardHover"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-sosmas-purple-deep bg-sosmas-cream-dark">
        <img
          src={imgSrc}
          alt={campaign.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgSrc(FALLBACK_IMG)}
        />
        <div className="absolute left-0 top-0 flex">
          {campaign.is_emergency && (
            <span className="eyebrow bg-sosmas-maroon px-3 py-1.5 text-sosmas-cream">
              Darurat
            </span>
          )}
          <span className="eyebrow bg-sosmas-amber px-3 py-1.5 text-sosmas-purple-deep">
            {getCategoryLabel(campaign.category)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="headline line-clamp-3 text-2xl text-sosmas-purple-deep">
          {campaign.title}
        </h3>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-sosmas-ink/65">
          {campaign.summary}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-extrabold text-sosmas-purple-deep">
              {formatRupiah(campaign.collected_amount)}
            </span>
            <span className="headline text-xl text-sosmas-maroon">{percentage}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-sm bg-sosmas-purple-deep/10">
            <div
              className="h-full bg-sosmas-amber transition-all duration-700"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-sosmas-ink/55">
            dari target {formatRupiah(campaign.target_amount)}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-sosmas-purple-deep/15 pt-4 text-xs font-semibold text-sosmas-ink/60">
          <span>
            {campaign.donor_count.toLocaleString("id-ID")} donatur ·{" "}
            {campaign.days_left > 0 ? `${campaign.days_left} hari lagi` : "Selesai"}
          </span>
          <span className="inline-flex items-center gap-1 font-extrabold uppercase text-sosmas-purple group-hover:text-sosmas-maroon">
            Donasi
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
