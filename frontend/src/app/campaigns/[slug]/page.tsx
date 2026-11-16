import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import {
  ArrowLeft,
  Clock,
  Users,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { SongketStar, SongketBand } from "@/components/brand/Songket";
import { formatRupiah, calculatePercentage, getCategoryLabel } from "@/lib/utils";
import { CampaignTabs } from "@/components/campaign/CampaignTabs";
import { CampaignDetailInteractive } from "@/components/campaign/CampaignDetailInteractive";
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
    <div className="min-h-screen pb-28 lg:pb-20">
      {/* Header kampanye */}
      <section className="relative overflow-hidden bg-sosmas-purple-deep text-sosmas-cream">
        <SongketStar
          className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 opacity-[0.08]"
          withAccents={false}
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
          <Link
            href="/#katalog"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sosmas-cream/70 transition hover:text-sosmas-amber"
          >
            <ArrowLeft className="h-4 w-4" />
            Semua Program
          </Link>

          <div className="mt-6 flex flex-wrap gap-2">
            {campaign.is_emergency && (
              <span className="eyebrow inline-flex items-center gap-1.5 rounded-md bg-sosmas-maroon px-3 py-1.5 text-sosmas-cream">
                <AlertTriangle className="h-3.5 w-3.5 text-sosmas-amber" />
                Darurat
              </span>
            )}
            <span className="eyebrow rounded-md bg-sosmas-amber px-3 py-1.5 text-sosmas-purple-deep">
              {getCategoryLabel(campaign.category)}
            </span>
          </div>

          <h1 className="headline mt-5 max-w-4xl text-4xl text-sosmas-cream sm:text-5xl lg:text-6xl">
            {campaign.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-sosmas-cream/70">
            Digalang oleh
            <span className="subhead text-xl text-sosmas-amber">
              Departemen Sosmas BEM KM Unsri
            </span>
          </p>
        </div>
        <SongketBand background="#790000" color="#FFBD36" />
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Kolom utama */}
          <div className="lg:col-span-8">
            <div className="relative">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl bg-sosmas-amber" />
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-sosmas-purple-deep">
                <img
                  src={campaign.banner_image_url}
                  alt={campaign.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <CampaignTabs
              campaign={campaign}
              updates={updates}
              disbursements={disbursements}
              prayers={prayers}
            />
          </div>

          {/* Sidebar donasi */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-white shadow-blockPurple">
              <div className="bg-sosmas-amber px-6 py-3">
                <p className="eyebrow text-sosmas-purple-deep">Status Penggalangan</p>
              </div>
              <div className="p-6">
                <p className="eyebrow text-sosmas-ink/50">Terkumpul</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="headline text-4xl text-sosmas-purple-deep">
                    {formatRupiah(campaign.collected_amount)}
                  </span>
                  <span className="headline text-2xl text-sosmas-maroon">{percentage}%</span>
                </div>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-sm bg-sosmas-purple-deep/10">
                  <div
                    className="h-full bg-sosmas-amber transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-sosmas-ink/60">
                  dari target{" "}
                  <span className="font-bold text-sosmas-ink">
                    {formatRupiah(campaign.target_amount)}
                  </span>
                </p>

                <dl className="mt-6 grid grid-cols-2 border-y-2 border-dashed border-sosmas-purple-deep/15 py-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-sosmas-maroon" />
                    <div>
                      <dt className="text-[11px] text-sosmas-ink/50">Donatur</dt>
                      <dd className="text-lg font-extrabold text-sosmas-ink">
                        {campaign.donor_count.toLocaleString("id-ID")}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-sosmas-maroon" />
                    <div>
                      <dt className="text-[11px] text-sosmas-ink/50">Sisa waktu</dt>
                      <dd className="text-lg font-extrabold text-sosmas-ink">
                        {campaign.days_left > 0 ? `${campaign.days_left} hari` : "Selesai"}
                      </dd>
                    </div>
                  </div>
                </dl>

                <CampaignDetailInteractive campaign={campaign} />

                <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-sosmas-ink/55">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sosmas-purple" />
                  Bayar via QRIS semua bank/e-wallet atau transfer ke rekening resmi Sosmas BEM KM Unsri.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
