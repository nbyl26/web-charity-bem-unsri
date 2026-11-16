"use client";

import React, { useState } from "react";
import type { CampaignListItem } from "@/types";
import { CampaignCard } from "../campaign/CampaignCard";
import { SectionHeading } from "@/components/brand/SectionHeading";
import { SongketStar } from "@/components/brand/Songket";

interface CampaignGridProps {
  initialCampaigns: CampaignListItem[];
}

const CATEGORIES = [
  { id: "all", label: "Semua" },
  { id: "tanggap_darurat", label: "Tanggap Darurat" },
  { id: "bencana", label: "Bencana Alam" },
  { id: "humanity_visit", label: "Humanity Visit" },
  { id: "sosial", label: "Sosial" },
];

export function CampaignGrid({ initialCampaigns }: CampaignGridProps) {
  const [selected, setSelected] = useState("all");

  const filtered =
    selected === "all"
      ? initialCampaigns
      : initialCampaigns.filter((c) => c.category === selected);

  return (
    <section id="katalog" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            script="Salurkan kebaikanmu"
            title="Program Donasi"
            description="Setiap rupiah yang kamu titipkan disalurkan langsung oleh relawan Sosmas ke lokasi, lengkap dengan laporan dan nota."
          />

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori">
            {CATEGORIES.map((cat) => {
              const active = selected === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelected(cat.id)}
                  className={`rounded-md border-2 px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                    active
                      ? "border-sosmas-purple-deep bg-sosmas-purple-deep text-sosmas-cream"
                      : "border-sosmas-purple-deep/20 bg-white text-sosmas-ink/70 hover:border-sosmas-purple-deep"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </div>
        ) : (
          <div className="mt-12 flex flex-col items-center rounded-xl border-2 border-dashed border-sosmas-purple-deep/20 bg-white py-16 text-center">
            <SongketStar className="h-12 w-12 opacity-60" />
            <p className="headline mt-4 text-2xl text-sosmas-purple">Belum ada program</p>
            <p className="mt-1 text-sm text-sosmas-ink/60">
              Coba pilih kategori lain untuk melihat program yang sedang berjalan.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
