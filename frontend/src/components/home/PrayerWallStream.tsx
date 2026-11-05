import React from "react";
import { MessageSquareHeart, Heart, Sparkles } from "lucide-react";
import type { PrayerWallItem } from "@/types";
import { formatRupiah, formatDate } from "@/lib/utils";

interface PrayerWallStreamProps {
  prayers: PrayerWallItem[];
}

export function PrayerWallStream({ prayers }: PrayerWallStreamProps) {
  // Mock prayers if backend hasn't seeded prayers yet
  const displayPrayers =
    prayers && prayers.length > 0
      ? prayers
      : [
          {
            id: "1",
            donor_name: "Ahmad Fauzan",
            is_anonymous: false,
            amount: 50000,
            prayer_message: "Semoga saudara-saudara kita di Muratara diberikan ketabahan dan perlindungan oleh Allah SWT.",
            campaign_title: "Tanggap Darurat Banjir Muratara",
            donated_at: new Date().toISOString(),
          },
          {
            id: "2",
            donor_name: "Hamba Allah",
            is_anonymous: true,
            amount: 100000,
            prayer_message: "Sedikit rezeki untuk adik-adik di panti asuhan, semoga bermanfaat dan berkah selalu.",
            campaign_title: "Humanity Visit 2026",
            donated_at: new Date().toISOString(),
          },
          {
            id: "3",
            donor_name: "Siti Rahmawati",
            is_anonymous: false,
            amount: 25000,
            prayer_message: "Tetap semangat kawan-kawan relawan BEM Unsri yang bertugas di posko bencana!",
            campaign_title: "Tanggap Darurat Banjir Muratara",
            donated_at: new Date().toISOString(),
          },
        ];

  return (
    <section id="doa" className="bg-slate-100/70 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-sosmas-purple">
            <Sparkles className="h-3.5 w-3.5 text-sosmas-amber-dark" />
            UNTUK SAUDARA KITA
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Dinding Doa & Kata Penyemangat
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs text-slate-500 sm:text-sm">
            Setiap doa tulus dari para donatur menjadi lentera harapan bagi saudara-saudara kita di lokasi bencana.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayPrayers.map((prayer) => (
            <div
              key={prayer.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sosmas-purple to-purple-800 text-xs font-bold text-sosmas-amber">
                      {prayer.is_anonymous ? "HA" : prayer.donor_name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {prayer.is_anonymous ? "Hamba Allah" : prayer.donor_name}
                      </p>
                      <p className="text-[11px] font-medium text-emerald-600">
                        Berdonasi {formatRupiah(prayer.amount)}
                      </p>
                    </div>
                  </div>
                  <MessageSquareHeart className="h-5 w-5 text-sosmas-amber-dark shrink-0" />
                </div>

                <p className="mt-4 text-xs italic leading-relaxed text-slate-600">
                  &ldquo;{prayer.prayer_message || "Semoga bermanfaat dan lekas pulih."}&rdquo;
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="line-clamp-1 font-medium text-slate-500">
                  {prayer.campaign_title || "Program Kemanusiaan"}
                </span>
                <span className="shrink-0">{formatDate(prayer.donated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

