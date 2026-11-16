import React from "react";
import type { OverviewStats } from "@/types";
import { formatRupiah } from "@/lib/utils";

interface StatsOverviewProps {
  stats?: OverviewStats | null;
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const items = [
    {
      label: "Dana Terhimpun",
      value: stats ? formatRupiah(stats.total_donations_collected) : "—",
    },
    {
      label: "Donatur",
      value: stats ? stats.total_donors_count.toLocaleString("id-ID") : "—",
    },
    {
      label: "Program Berjalan",
      value: stats ? String(stats.total_active_campaigns) : "—",
    },
    {
      label: "Program Tuntas",
      value: stats ? String(stats.total_completed_programs) : "—",
    },
  ];

  return (
    <section className="border-b-2 border-sosmas-purple-deep bg-sosmas-amber">
      <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => (
          <div
            key={item.label}
            className={`px-4 py-8 sm:px-8 ${
              idx % 2 === 0 ? "border-r-2" : "lg:border-r-2"
            } ${idx < 2 ? "border-b-2 lg:border-b-0" : ""} ${
              idx === 3 ? "lg:border-r-0" : ""
            } border-sosmas-purple-deep`}
          >
            <p className="headline text-3xl text-sosmas-purple-deep sm:text-4xl">
              {item.value}
            </p>
            <p className="eyebrow mt-2 text-sosmas-purple-deep/70">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
