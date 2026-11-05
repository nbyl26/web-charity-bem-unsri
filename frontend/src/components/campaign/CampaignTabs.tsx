"use client";

import React, { useState } from "react";
import {
  FileText,
  Radio,
  Receipt,
  MessageSquareHeart,
  Calendar,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import type {
  CampaignDetail,
  CampaignUpdateItem,
  DisbursementItem,
  PrayerWallItem,
} from "@/types";
import { formatRupiah, formatDate } from "@/lib/utils";

interface CampaignTabsProps {
  campaign: CampaignDetail;
  updates: CampaignUpdateItem[];
  disbursements: DisbursementItem[];
  prayers: PrayerWallItem[];
}

export function CampaignTabs({
  campaign,
  updates,
  disbursements,
  prayers,
}: CampaignTabsProps) {
  const [activeTab, setActiveTab] = useState<
    "story" | "updates" | "transparency" | "prayers"
  >("story");
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  const tabs = [
    { id: "story", label: "Cerita", count: null, icon: FileText },
    {
      id: "updates",
      label: "Kabar Lapangan",
      count: updates.length,
      icon: Radio,
    },
    {
      id: "transparency",
      label: "Transparansi Dana",
      count: disbursements.length,
      icon: Receipt,
    },
    {
      id: "prayers",
      label: "Dinding Doa",
      count: prayers.length,
      icon: MessageSquareHeart,
    },
  ];

  return (
    <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white shadow-card">
      {/* Tab Navigation Headers */}
      <div className="flex border-b border-slate-200 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 border-b-2 px-6 py-4 text-sm font-bold whitespace-nowrap transition-all ${
                isActive
                  ? "border-sosmas-purple text-sosmas-purple bg-purple-50/50"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count !== null && tab.count > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-sosmas-purple text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="p-6 sm:p-8">
        {/* 1. CERITA TAB */}
        {activeTab === "story" && (
          <div className="prose prose-slate max-w-none">
            <h3 className="text-xl font-bold text-slate-900">
              Tentang Program Penggalangan Dana Ini
            </h3>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {campaign.description || campaign.summary}
            </div>

            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-sosmas-amber-dark shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <span className="font-bold">Komitmen Keaslian:</span> Seluruh
                  bantuan dana dikelola oleh Departemen Sosial Masyarakat BEM KM
                  Universitas Sriwijaya berkoordinasi dengan BPBD dan pemerintah
                  daerah setempat. Bukti nota kuitansi dapat diakses pada tab
                  &quot;Transparansi Dana&quot;.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. KABAR LAPANGAN (UPDATES) TAB */}
        {activeTab === "updates" && (
          <div className="space-y-8">
            {updates.length > 0 ? (
              <div className="relative border-l-2 border-purple-200 ml-4 pl-6 space-y-8">
                {updates.map((update) => (
                  <div key={update.id} className="relative group">
                    {/* Timeline bullet */}
                    <div className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-white bg-sosmas-purple shadow" />

                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatDate(update.published_at)}</span>
                    </div>

                    <h4 className="mt-1 text-base font-bold text-slate-900">
                      {update.title}
                    </h4>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {update.content}
                    </p>

                    {update.image_url && (
                      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                        <img
                          src={update.image_url}
                          alt={update.title}
                          className="max-h-96 w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <Radio className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 font-bold text-sm">Belum Ada Kabar Lapangan Baru</p>
                <p className="text-xs">
                  Relawan kami akan segera membagikan laporan perkembangan penyaluran di sini.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3. TRANSPARANSI DANA & NOTA BELANJA TAB */}
        {activeTab === "transparency" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Total Pengeluaran Tersalurkan</p>
                <p className="text-xl font-extrabold text-sosmas-purple-deep">
                  {formatRupiah(
                    disbursements.reduce((acc, curr) => acc + curr.amount_spent, 0)
                  )}
                </p>
              </div>
              <div className="text-xs text-emerald-700 bg-emerald-100 rounded-full px-3 py-1 font-semibold inline-flex items-center self-start sm:self-center">
                ✓ Diaudit dan Terverifikasi oleh Panitia BEM
              </div>
            </div>

            {disbursements.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                      <th className="py-3 px-4">Deskripsi Belanja</th>
                      <th className="py-3 px-4">Nominal</th>
                      <th className="py-3 px-4 rounded-r-xl">Bukti Kuitansi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {disbursements.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4 font-medium text-slate-500">
                          {formatDate(item.distribution_date)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {item.title}
                          {item.notes && (
                            <p className="text-[11px] font-normal text-slate-500 mt-0.5">
                              {item.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                          {formatRupiah(item.amount_spent)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedReceipt(item.receipt_image_url)}
                            className="inline-flex items-center gap-1 font-bold text-sosmas-purple hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Lihat Nota
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <Receipt className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 font-bold text-sm">Belum Ada Pencairan Dana</p>
                <p className="text-xs">
                  Dana yang terkumpul akan dicairkan bertahap dan nota pembelanjaan diunggah ke sini.
                </p>
              </div>
            )}

            {/* Lightbox Modal for Receipt Zoom */}
            {selectedReceipt && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                onClick={() => setSelectedReceipt(null)}
              >
                <div
                  className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={selectedReceipt}
                    alt="Bukti Nota Kuitansi"
                    className="max-h-[80vh] w-full object-contain rounded-xl"
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => setSelectedReceipt(null)}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. DINDING DOA TAB */}
        {activeTab === "prayers" && (
          <div className="space-y-4">
            {prayers.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {prayers.map((prayer) => (
                  <div
                    key={prayer.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sosmas-purple text-[10px] font-bold text-sosmas-amber">
                          {prayer.is_anonymous
                            ? "HA"
                            : prayer.donor_name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {prayer.is_anonymous ? "Hamba Allah" : prayer.donor_name}
                          </p>
                          <p className="text-[10px] text-emerald-600 font-semibold">
                            Berdonasi {formatRupiah(prayer.amount)}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {formatDate(prayer.donated_at)}
                      </span>
                    </div>
                    <p className="mt-3 text-xs italic text-slate-600 leading-relaxed">
                      &ldquo;{prayer.prayer_message || "Semoga lekas pulih dan berkah untuk semua."}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <MessageSquareHeart className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 font-bold text-sm">Jadilah Yang Pertama Mendoakan</p>
                <p className="text-xs">
                  Klik tombol donasi dan sampaikan pesan doa tulus Anda untuk para korban.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

