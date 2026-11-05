"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Users, ArrowRight, AlertTriangle } from "lucide-react";
import type { CampaignListItem } from "@/types";
import { formatRupiah, calculatePercentage, getCategoryLabel } from "@/lib/utils";

interface CampaignCardProps {
  campaign: CampaignListItem;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const [imgSrc, setImgSrc] = useState(
    campaign.banner_image_url ||
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800"
  );

  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-cardHover">
      {/* Banner Image Container */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={campaign.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => {
            setImgSrc("https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800");
          }}
        />
        {/* Category & Emergency Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {campaign.is_emergency && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sosmas-maroon px-2.5 py-1 text-xs font-bold text-white shadow-md animate-pulse">
              <AlertTriangle className="h-3.5 w-3.5" />
              Darurat
            </span>
          )}
          <span className="rounded-full bg-slate-900/80 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-white shadow">
            {getCategoryLabel(campaign.category)}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/campaigns/${campaign.slug}`}>
          <h3 className="line-clamp-2 text-lg font-bold text-slate-900 transition-colors group-hover:text-sosmas-purple">
            {campaign.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {campaign.summary}
        </p>

        {/* Fundraising Progress Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-sosmas-purple-deep">Terkumpul</span>
            <span className="text-sosmas-amber-dark font-bold">{percentage}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sosmas-amber to-sosmas-amber-dark transition-all duration-700"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="font-bold text-slate-900">
              {formatRupiah(campaign.collected_amount)}
            </span>
            <span className="text-slate-500">
              dari {formatRupiah(campaign.target_amount)}
            </span>
          </div>
        </div>

        {/* Card Footer: Metadata & CTA */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <Users className="h-4 w-4 text-slate-400" />
            <span>{campaign.donor_count} Donatur</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>{campaign.days_left > 0 ? `${campaign.days_left} hari lagi` : "Selesai"}</span>
          </div>
        </div>

        <div className="mt-4 pt-1">
          <Link
            href={`/campaigns/${campaign.slug}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-sosmas-purple-deep transition-all hover:bg-sosmas-amber hover:text-slate-900 group-hover:bg-sosmas-amber"
          >
            Donasi Sekarang
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
