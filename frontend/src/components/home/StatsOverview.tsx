import React from "react";
import { Coins, Users, CheckCircle, HandHeart } from "lucide-react";
import type { OverviewStats } from "@/types";
import { formatRupiah } from "@/lib/utils";

interface StatsOverviewProps {
  stats?: OverviewStats | null;
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const statItems = [
    {
      label: "Total Donasi Terhimpun",
      value: stats ? formatRupiah(stats.total_donations_collected) : "Rp 85.450.000",
      description: "Tersalurkan langsung ke lokasi",
      icon: Coins,
      color: "text-sosmas-amber-dark bg-amber-50",
    },
    {
      label: "Donatur Kebaikan",
      value: stats ? `${stats.total_donors_count.toLocaleString("id-ID")}+` : "1.420+",
      description: "Mahasiswa & masyarakat umum",
      icon: Users,
      color: "text-sosmas-purple bg-purple-50",
    },
    {
      label: "Program Kemanusiaan",
      value: stats ? stats.total_active_campaigns : 4,
      description: "Sedang berjalan & siap disalurkan",
      icon: HandHeart,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Akuntabilitas & Audit",
      value: "100%",
      description: "Dilengkapi bukti kuitansi belanja",
      icon: CheckCircle,
      color: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <section className="relative z-10 -mt-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl sm:grid-cols-2 lg:grid-cols-4">
        {statItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex items-center gap-4 rounded-2xl p-4 transition-all hover:bg-slate-50"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.color}`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-slate-700">{item.label}</p>
                <p className="text-[11px] text-slate-500">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

