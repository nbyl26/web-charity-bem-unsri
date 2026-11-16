import React from "react";
import type { PrayerWallItem } from "@/types";
import { formatRupiah, formatDate } from "@/lib/utils";
import { SectionHeading } from "@/components/brand/SectionHeading";
import { SongketStar } from "@/components/brand/Songket";

interface PrayerWallStreamProps {
  prayers: PrayerWallItem[];
}

export function PrayerWallStream({ prayers }: PrayerWallStreamProps) {
  return (
    <section id="doa" className="relative scroll-mt-20 overflow-hidden bg-sosmas-purple py-20">
      <SongketStar
        className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 opacity-[0.07]"
        withAccents={false}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          tone="dark"
          align="center"
          script="Untuk saudara kita"
          title="Dinding Doa"
          description="Doa dan kata penyemangat dari para donatur untuk saudara-saudara kita yang sedang diuji."
        />

        {prayers.length > 0 ? (
          <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
            {prayers.map((p) => {
              const name = p.is_anonymous ? "Hamba Allah" : p.donor_name;
              return (
                <figure
                  key={p.id}
                  className="mb-6 break-inside-avoid rounded-xl bg-sosmas-cream p-6"
                >
                  <span className="headline block text-6xl leading-none text-sosmas-amber">
                    &ldquo;
                  </span>
                  <blockquote className="-mt-4 text-[15px] leading-relaxed text-sosmas-ink/85">
                    {p.prayer_message || "Semoga bermanfaat dan lekas pulih."}
                  </blockquote>
                  <figcaption className="mt-5 flex items-end justify-between gap-3 border-t-2 border-dashed border-sosmas-purple-deep/15 pt-4">
                    <div>
                      <p className="subhead text-2xl text-sosmas-maroon">{name}</p>
                      {p.campaign_title && (
                        <p className="mt-1 line-clamp-1 text-[11px] text-sosmas-ink/50">
                          {p.campaign_title}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-extrabold text-sosmas-purple">
                        {formatRupiah(p.amount)}
                      </p>
                      <p className="text-[10px] text-sosmas-ink/45">
                        {formatDate(p.donated_at)}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-md rounded-xl border-2 border-dashed border-sosmas-cream/25 p-10 text-center">
            <p className="subhead text-2xl text-sosmas-amber">Belum ada doa</p>
            <p className="mt-2 text-sm text-sosmas-cream/70">
              Jadilah yang pertama mengirimkan doa lewat donasimu.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
