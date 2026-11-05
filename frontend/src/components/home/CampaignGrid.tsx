"use client";

import React, { useState } from "react";
import type { CampaignListItem } from "@/types";
import { CampaignCard } from "../campaign/CampaignCard";
import { Sparkles, Inbox } from "lucide-react";

interface CampaignGridProps {
  initialCampaigns: CampaignListItem[];
}

export function CampaignGrid({ initialCampaigns }: CampaignGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", label: "Semua Program" },
    { id: "tanggap_darurat", label: "Tanggap Darurat" },
    { id: "bencana", label: "Bencana Alam" },
    { id: "humanity_visit", label: "Humanity Visit" },
    { id: "sosial", label: "Sosial & Pendidikan" },
  ];

  const filteredCampaigns =
    selectedCategory === "all"
      ? initialCampaigns
      : initialCampaigns.filter((c) => c.category === selectedCategory);

  return (
    <section id="katalog" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-sosmas-purple uppercase">
            <Sparkles className="h-4 w-4 text-sosmas-amber-dark" />
            Pilihan Program Donasi
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Salurkan Kebaikan Anda Hari Ini
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Setiap rupiah yang Anda titipkan akan disalurkan langsung kepada mereka yang membutuhkan.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                selectedCategory === cat.id
                  ? "bg-sosmas-purple text-white shadow-md shadow-purple-900/20"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Campaigns */}
      {filteredCampaigns.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      ) : (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="mt-4 font-bold text-slate-700">Belum ada kampanye di kategori ini</p>
          <p className="mt-1 text-xs text-slate-500">Silakan pilih kategori lain untuk melihat program donasi aktif.</p>
        </div>
      )}
    </section>
  );
}

