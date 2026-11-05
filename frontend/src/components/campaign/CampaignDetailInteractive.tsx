"use client";

import React, { useState } from "react";
import { Heart, Share2 } from "lucide-react";
import { DonationModal } from "@/components/donation/DonationModal";
import type { CampaignDetail } from "@/types";
import { formatRupiah, calculatePercentage } from "@/lib/utils";

interface CampaignDetailInteractiveProps {
  campaign: CampaignDetail;
}

export function CampaignDetailInteractive({
  campaign,
}: CampaignDetailInteractiveProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  return (
    <>
      {/* Desktop Donation Action Box in Sidebar */}
      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sosmas-amber py-4 text-base font-bold text-sosmas-purple-deep shadow-cta transition-all hover:bg-sosmas-amber-hover hover:scale-[1.02] active:scale-[0.98]"
        >
          <Heart className="h-5 w-5 fill-sosmas-purple-deep" />
          Donasi Sekarang (3-Klik)
        </button>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: campaign.title,
                text: campaign.summary,
                url: window.location.href,
              });
            } else {
              navigator.clipboard.writeText(window.location.href);
              alert("Tautan kampanye berhasil disalin!");
            }
          }}
        >
          <Share2 className="h-4 w-4 text-sosmas-purple" />
          Bagikan ke WhatsApp & IG Story
        </button>
      </div>

      {/* Floating Sticky Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="text-[10px] text-slate-500">Terkumpul</p>
          <p className="text-sm font-bold text-slate-900">
            {formatRupiah(campaign.collected_amount)} ({percentage}%)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center rounded-xl bg-sosmas-amber px-6 py-2.5 text-xs font-bold text-sosmas-purple-deep shadow-cta"
        >
          <Heart className="mr-1.5 h-4 w-4 fill-sosmas-purple-deep" />
          Donasi Sekarang
        </button>
      </div>

      {/* The 3-Click Checkout Donation Modal */}
      <DonationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        campaignId={campaign.id}
        campaignTitle={campaign.title}
      />
    </>
  );
}

