"use client";

import React, { useState } from "react";
import { Share2 } from "lucide-react";
import { DonationModal } from "@/components/donation/DonationModal";
import type { CampaignDetail } from "@/types";
import { formatRupiah, calculatePercentage } from "@/lib/utils";

interface CampaignDetailInteractiveProps {
  campaign: CampaignDetail;
}

export function CampaignDetailInteractive({ campaign }: CampaignDetailInteractiveProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: campaign.title,
          text: campaign.summary,
          url: window.location.href,
        });
      } catch {
        /* dibatalkan pengguna */
      }
      return;
    }
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="btn-primary w-full py-4 text-base"
        >
          Donasi Sekarang
        </button>
        <button type="button" onClick={handleShare} className="btn-outline w-full py-3">
          <Share2 className="h-4 w-4" />
          {copied ? "Tautan tersalin!" : "Bagikan ke WA & IG Story"}
        </button>
      </div>

      {/* Bar donasi melayang (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t-2 border-sosmas-purple-deep bg-sosmas-cream px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="eyebrow text-sosmas-ink/50">Terkumpul · {percentage}%</p>
          <p className="headline truncate text-xl text-sosmas-purple-deep">
            {formatRupiah(campaign.collected_amount)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="btn-primary shrink-0 px-5 py-2.5 shadow-none"
        >
          Donasi
        </button>
      </div>

      <DonationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        campaignId={campaign.id}
        campaignTitle={campaign.title}
      />
    </>
  );
}
