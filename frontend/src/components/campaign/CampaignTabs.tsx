"use client";

import React, { useState } from "react";
import { ExternalLink, X } from "lucide-react";
import type {
  CampaignDetail,
  CampaignUpdateItem,
  DisbursementItem,
  PrayerWallItem,
} from "@/types";
import { formatRupiah, formatDate } from "@/lib/utils";
import { SongketStar } from "@/components/brand/Songket";

interface CampaignTabsProps {
  campaign: CampaignDetail;
  updates: CampaignUpdateItem[];
  disbursements: DisbursementItem[];
  prayers: PrayerWallItem[];
}

type TabId = "story" | "updates" | "transparency" | "prayers";

export function CampaignTabs({ campaign, updates, disbursements, prayers }: CampaignTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("story");
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const tabs: { id: TabId; label: string; count: number | null }[] = [
    { id: "story", label: "Cerita", count: null },
    { id: "updates", label: "Kabar Lapangan", count: updates.length },
    { id: "transparency", label: "Transparansi", count: disbursements.length },
    { id: "prayers", label: "Doa", count: prayers.length },
  ];

  const totalSpent = disbursements.reduce((acc, d) => acc + d.amount_spent, 0);

  return (
    <div className="mt-12">
      {/* Tab header */}
      <div className="flex gap-1 overflow-x-auto border-b-2 border-sosmas-purple-deep" role="tablist">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-0.5 flex shrink-0 items-center gap-2 rounded-t-lg border-2 px-5 py-3 text-sm font-extrabold uppercase tracking-wide transition ${
                active
                  ? "border-sosmas-purple-deep border-b-sosmas-cream bg-sosmas-cream text-sosmas-purple-deep"
                  : "border-transparent text-sosmas-ink/50 hover:text-sosmas-purple-deep"
              }`}
            >
              {tab.label}
              {tab.count !== null && tab.count > 0 && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-sosmas-amber text-sosmas-purple-deep" : "bg-sosmas-purple-deep/10"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-8">
        {/* CERITA */}
        {activeTab === "story" && (
          <div>
            <p className="subhead text-2xl text-sosmas-maroon">Tentang program ini</p>
            <div className="mt-4 whitespace-pre-line text-[15px] leading-[1.8] text-sosmas-ink/80">
              {campaign.description || campaign.summary}
            </div>
            <div className="mt-10 flex gap-4 rounded-xl border-2 border-sosmas-purple-deep bg-white p-5">
              <SongketStar className="h-10 w-10 shrink-0" />
              <p className="text-sm leading-relaxed text-sosmas-ink/75">
                <span className="font-extrabold text-sosmas-purple-deep">Komitmen amanah. </span>
                Dana dikelola Departemen Sosial Masyarakat BEM KM Universitas
                Sriwijaya berkoordinasi dengan BPBD dan pemerintah setempat.
                Bukti nota bisa dicek di tab Transparansi.
              </p>
            </div>
          </div>
        )}

        {/* KABAR LAPANGAN */}
        {activeTab === "updates" &&
          (updates.length > 0 ? (
            <ol className="relative ml-3 space-y-12 border-l-2 border-dashed border-sosmas-purple-deep/30 pl-8">
              {updates.map((u) => (
                <li key={u.id} className="relative">
                  <SongketStar className="absolute -left-[45px] top-0 h-6 w-6" withAccents={false} />
                  <p className="eyebrow text-sosmas-maroon">{formatDate(u.published_at)}</p>
                  <h4 className="headline mt-2 text-2xl text-sosmas-purple-deep">{u.title}</h4>
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-sosmas-ink/75">
                    {u.content}
                  </p>
                  {u.image_url && (
                    <button
                      type="button"
                      onClick={() => setLightbox({ src: u.image_url!, alt: u.title })}
                      className="group mt-5 block w-full overflow-hidden rounded-xl border-2 border-sosmas-purple-deep"
                    >
                      <img
                        src={u.image_url}
                        alt={u.title}
                        className="max-h-[420px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </button>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              title="Belum ada kabar lapangan"
              body="Relawan akan membagikan foto dan perkembangan penyaluran di sini."
            />
          ))}

        {/* TRANSPARANSI */}
        {activeTab === "transparency" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-xl bg-sosmas-purple-deep p-6 text-sosmas-cream sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-sosmas-cream/60">Total tersalurkan</p>
                <p className="headline mt-1 text-4xl text-sosmas-amber">{formatRupiah(totalSpent)}</p>
              </div>
              <p className="text-xs text-sosmas-cream/70">
                {disbursements.length} laporan pencairan · diverifikasi panitia
              </p>
            </div>

            {disbursements.length > 0 ? (
              <ul className="divide-y-2 divide-dashed divide-sosmas-purple-deep/15 rounded-xl border-2 border-sosmas-purple-deep bg-white">
                {disbursements.map((d) => (
                  <li key={d.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs text-sosmas-ink/50">{formatDate(d.distribution_date)}</p>
                      <p className="mt-0.5 font-extrabold text-sosmas-ink">{d.title}</p>
                      {d.notes && <p className="mt-1 text-xs text-sosmas-ink/60">{d.notes}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <span className="headline text-xl text-sosmas-purple-deep">
                        {formatRupiah(d.amount_spent)}
                      </span>
                      <button
                        onClick={() => setLightbox({ src: d.receipt_image_url, alt: `Nota: ${d.title}` })}
                        className="inline-flex items-center gap-1 rounded-md border-2 border-sosmas-purple-deep px-3 py-1.5 text-xs font-bold uppercase text-sosmas-purple-deep transition hover:bg-sosmas-amber"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Nota
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="Belum ada pencairan"
                body="Dana dicairkan bertahap dan setiap nota belanja akan diunggah di sini."
              />
            )}
          </div>
        )}

        {/* DOA */}
        {activeTab === "prayers" &&
          (prayers.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prayers.map((p) => (
                <figure key={p.id} className="rounded-xl border-2 border-sosmas-purple-deep/15 bg-white p-5">
                  <blockquote className="text-sm leading-relaxed text-sosmas-ink/80">
                    &ldquo;{p.prayer_message || "Semoga lekas pulih dan berkah untuk semua."}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 flex items-end justify-between">
                    <span className="subhead text-xl text-sosmas-maroon">
                      {p.is_anonymous ? "Hamba Allah" : p.donor_name}
                    </span>
                    <span className="text-right text-[11px] text-sosmas-ink/50">
                      <span className="block font-bold text-sosmas-purple">{formatRupiah(p.amount)}</span>
                      {formatDate(p.donated_at)}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Jadilah yang pertama mendoakan"
              body="Tulis doa tulusmu saat berdonasi untuk saudara kita."
            />
          ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 rounded-md border-2 border-sosmas-cream/40 p-2 text-sosmas-cream hover:text-sosmas-amber"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-sosmas-purple-deep/20 py-14 text-center">
      <SongketStar className="h-10 w-10 opacity-60" />
      <p className="headline mt-4 text-xl text-sosmas-purple-deep">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-sosmas-ink/60">{body}</p>
    </div>
  );
}
