import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import {
  ArrowLeft,
  Share2,
  Heart,
  Clock,
  Users,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { formatRupiah, calculatePercentage, getCategoryLabel } from "@/lib/utils";
import { CampaignTabs } from "@/components/campaign/CampaignTabs";
import type { CampaignDetail, CampaignUpdateItem, DisbursementItem, PrayerWallItem } from "@/types";

interface CampaignDetailPageProps {
  params: {
    slug: string;
  };
}

export const revalidate = 10;

export default async function CampaignDetailPage({
  params,
}: CampaignDetailPageProps) {
  const { slug } = params;

  let campaign: CampaignDetail | null = null;
  let updates: CampaignUpdateItem[] = [];
  let disbursements: DisbursementItem[] = [];
  let prayers: PrayerWallItem[] = [];

  try {
    const [campaignRes, updatesRes, reportsRes, donationsRes] =
      await Promise.allSettled([
        api.getCampaignBySlug(slug),
        api.getCampaignUpdates(slug),
        api.getCampaignReports(slug),
        api.getCampaignDonations(slug),
      ]);

    if (campaignRes.status === "fulfilled") {
      campaign = campaignRes.value;
    }
    if (updatesRes.status === "fulfilled") {
      updates = updatesRes.value;
    }
    if (reportsRes.status === "fulfilled") {
      disbursements = reportsRes.value.items || [];
    }
    if (donationsRes.status === "fulfilled") {
      prayers = donationsRes.value;
    }
  } catch (error) {
    console.error("Error loading campaign:", error);
  }

  // Graceful fallback mock if backend is unseeded or running standalone
  if (!campaign) {
    if (slug === "tanggap-darurat-banjir-muratara") {
      campaign = {
        id: "mock-1",
        title: "Tanggap Darurat: Bantuan Banjir Bandang & Longsor Muratara",
        slug: "tanggap-darurat-banjir-muratara",
        category: "tanggap_darurat",
        summary:
          "Banjir bandang merendam ratusan rumah warga di Musi Rawas Utara. BEM KM Unsri menerjunkan relawan dan membuka dapur umum darurat.",
        description: `Curah hujan ekstrem di wilayah Sumatera Selatan mengakibatkan meluapnya sungai di Kabupaten Musi Rawas Utara (Muratara). Ratusan rumah terendam banjir dan jalur transportasi terputus.

Departemen Sosial Masyarakat (Sosmas) BEM KM Universitas Sriwijaya bergerak cepat menerjunkan Tim Relawan Tanggap Bencana ke titik terdampak untuk:
1. Membuka Posko Dapur Umum Darurat untuk 500+ pengungsi.
2. Menyalurkan bantuan pangan, selimut hangat, dan pakaian layak pakai.
3. Memberikan pertolongan pertama & obat-obatan untuk balita dan lansia.

Mari ulurkan tangan dan satukan kepedulian bersama BEM KM Unsri. Setiap rupiah bantuan Anda sangat berarti bagi saudara kita yang tertimpa musibah.`,
        target_amount: 50000000,
        collected_amount: 32500000,
        percentage: 65,
        donor_count: 428,
        days_left: 12,
        banner_image_url:
          "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1200",
        is_emergency: true,
        status: "active",
        created_at: new Date().toISOString(),
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 12 * 86400000).toISOString(),
        updates: [],
        disbursements: [],
      };
      updates = [
        {
          id: "u-1",
          title: "Tim Relawan Sosmas BEM Unsri Tiba di Posko Induk Muratara",
          content:
            "Alhamdulillah, tim kloter 1 relawan mahasiswa tiba dengan selamat membawa 200 paket sembako awal dan obat-obatan. Kondisi air masih setinggi 80 cm di beberapa titik.",
          image_url:
            "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800",
          published_at: new Date().toISOString(),
        },
      ];
      disbursements = [
        {
          id: "d-1",
          title: "Pembelian Bahan Pokok Dapur Umum & Gas Elpiji",
          amount_spent: 8500000,
          distribution_date: new Date().toISOString(),
          receipt_image_url:
            "https://images.unsplash.com/photo-1554415707-9e49fe74a661?w=800",
          notes: "Belanja beras 10 karung, telur 20 karpet, dan minyak goreng di grosir lokal.",
          created_at: new Date().toISOString(),
        },
      ];
      prayers = [
        {
          id: "p-1",
          donor_name: "Muhammad Rizky",
          is_anonymous: false,
          amount: 50000,
          prayer_message: "Semoga warga Muratara diberi kesabaran dan lekas surut banjirnya.",
          donated_at: new Date().toISOString(),
        },
      ];
    } else {
      notFound();
    }
  }

  const percentage = calculatePercentage(
    campaign.collected_amount,
    campaign.target_amount
  );

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Top Navigation Breadcrumb */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/#katalog"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 transition hover:text-sosmas-purple"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog Program
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 font-bold text-sosmas-purple">
              {getCategoryLabel(campaign.category)}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Column (Left, 8 Cols) */}
          <div className="lg:col-span-8">
            {/* Banner Image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-slate-900 shadow-card">
              <img
                src={campaign.banner_image_url}
                alt={campaign.title}
                className="h-full w-full object-cover"
              />
              {campaign.is_emergency && (
                <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-sosmas-maroon px-3 py-1.5 text-xs font-bold text-white shadow-lg animate-pulse">
                  <AlertTriangle className="h-4 w-4 text-sosmas-amber" />
                  KEDARURATAN BENCANA TINGGI
                </div>
              )}
            </div>

            {/* Campaign Header Info */}
            <div className="mt-6">
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl sm:leading-tight">
                {campaign.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sosmas-purple text-[10px] font-bold text-sosmas-amber">
                    BEM
                  </div>
                  <span className="font-bold text-slate-800">
                    Departemen Sosmas BEM KM Unsri
                  </span>
                </div>
                <span className="hidden sm:inline text-slate-300">•</span>
                <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <ShieldCheck className="h-4 w-4" />
                  Penggalang Resmi Terverifikasi
                </div>
              </div>
            </div>

            {/* Interactive 4 Tabs: Cerita, Kabar Lapangan, Transparansi, Dinding Doa */}
            <CampaignTabs
              campaign={campaign}
              updates={updates}
              disbursements={disbursements}
              prayers={prayers}
            />
          </div>

          {/* Sidebar Action Card (Right, 4 Cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
              <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                Status Penggalangan Dana
              </h3>

              {/* Progress and Numbers */}
              <div className="mt-4 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black text-slate-900 sm:text-3xl">
                    {formatRupiah(campaign.collected_amount)}
                  </span>
                  <span className="text-sm font-bold text-sosmas-amber-dark">
                    {percentage}%
                  </span>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sosmas-amber to-sosmas-amber-dark transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className="text-xs text-slate-500">
                  Tercapai dari target{" "}
                  <span className="font-bold text-slate-800">
                    {formatRupiah(campaign.target_amount)}
                  </span>
                </p>
              </div>

              {/* Stats Counters */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-slate-100 py-4 text-center">
                <div className="border-r border-slate-100">
                  <div className="flex items-center justify-center gap-1 text-slate-400">
                    <Users className="h-4 w-4" />
                    <span className="text-xs">Donatur</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {campaign.donor_count}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-slate-400">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs">Sisa Waktu</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {campaign.days_left > 0 ? `${campaign.days_left} Hari` : "Selesai"}
                  </p>
                </div>
              </div>

              {/* Primary Donation Action Button */}
              <div className="mt-6 space-y-3">
                <Link
                  href={`#donasi`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sosmas-amber py-4 text-base font-bold text-sosmas-purple-deep shadow-cta transition-all hover:bg-sosmas-amber-hover hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Heart className="h-5 w-5 fill-sosmas-purple-deep" />
                  Donasi Sekarang (3-Klik)
                </Link>

                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: campaign?.title,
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

              {/* Trust Callout */}
              <div className="mt-6 rounded-2xl bg-slate-50 p-3.5 text-center text-[11px] text-slate-500">
                🔒 Pembayaran aman via QRIS semua bank/e-wallet & transfer rekening resmi BEM Unsri.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar for Mobile Screen Donors */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-between border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div>
          <p className="text-[10px] text-slate-500">Terkumpul</p>
          <p className="text-sm font-bold text-slate-900">
            {formatRupiah(campaign.collected_amount)} ({percentage}%)
          </p>
        </div>
        <Link
          href={`#donasi`}
          className="inline-flex items-center justify-center rounded-xl bg-sosmas-amber px-6 py-2.5 text-xs font-bold text-sosmas-purple-deep shadow-cta"
        >
          <Heart className="mr-1.5 h-4 w-4 fill-sosmas-purple-deep" />
          Donasi Sekarang
        </Link>
      </div>
    </div>
  );
}
