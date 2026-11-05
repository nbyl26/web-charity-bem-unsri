import React from "react";
import { api } from "@/lib/api";
import { HeroEmergency } from "@/components/home/HeroEmergency";
import { StatsOverview } from "@/components/home/StatsOverview";
import { CampaignGrid } from "@/components/home/CampaignGrid";
import { PrayerWallStream } from "@/components/home/PrayerWallStream";
import { ShieldCheck, Receipt, Award, Users } from "lucide-react";
import type { CampaignListItem, OverviewStats, PrayerWallItem } from "@/types";

// Dynamic rendering for live fundraising
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let campaigns: CampaignListItem[] = [];
  let stats: OverviewStats | null = null;
  let prayers: PrayerWallItem[] = [];

  try {
    const [campaignsRes, statsRes, prayersRes] = await Promise.allSettled([
      api.getCampaigns({ status: "active" }),
      api.getStatsOverview(),
      api.getRecentPrayers(6),
    ]);

    if (campaignsRes.status === "fulfilled") {
      campaigns = campaignsRes.value.items;
    }
    if (statsRes.status === "fulfilled") {
      stats = statsRes.value;
    }
    if (prayersRes.status === "fulfilled") {
      prayers = prayersRes.value;
    }
  } catch (error) {
    console.error("Error fetching homepage data:", error);
  }

  // Fallback mock campaign if backend has not run seed yet
  if (campaigns.length === 0) {
    campaigns = [
      {
        id: "mock-1",
        title: "Tanggap Darurat: Bantuan Banjir Bandang & Longsor Muratara",
        slug: "tanggap-darurat-banjir-muratara",
        category: "tanggap_darurat",
        summary:
          "Banjir bandang merendam ratusan rumah warga di Musi Rawas Utara. BEM KM Unsri menerjunkan relawan dan membuka dapur umum darurat.",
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
      },
      {
        id: "mock-2",
        title: "Sosmas Humanity Visit: Renovasi Sekolah & Santunan Anak Yatim",
        slug: "humanity-visit-2026",
        category: "humanity_visit",
        summary:
          "Program pengabdian masyarakat tahunan untuk renovasi fasilitas belajar madrasah terpencil dan beasiswa perlengkapan sekolah.",
        target_amount: 25000000,
        collected_amount: 14200000,
        percentage: 57,
        donor_count: 184,
        days_left: 25,
        banner_image_url:
          "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200",
        is_emergency: false,
        status: "active",
        created_at: new Date().toISOString(),
      },
      {
        id: "mock-3",
        title: "Sedekah Pangan Lansia Dhuafa Sekitar Kampus Indralaya",
        slug: "sedekah-pangan-lansia-indralaya",
        category: "sosial",
        summary:
          "Paket sembako berkah bulanan untuk 100 keluarga lansia prasejahtera di desa-desa sekitar kampus Universitas Sriwijaya.",
        target_amount: 15000000,
        collected_amount: 9800000,
        percentage: 65,
        donor_count: 122,
        days_left: 8,
        banner_image_url:
          "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1200",
        is_emergency: false,
        status: "active",
        created_at: new Date().toISOString(),
      },
    ];
  }

  const emergencyCampaign =
    campaigns.find((c) => c.is_emergency) || campaigns[0] || null;

  return (
    <div className="flex flex-col">
      {/* 1. Hero Emergency Section */}
      <HeroEmergency emergencyCampaign={emergencyCampaign} />

      {/* 2. Key Impact Statistics Overview */}
      <StatsOverview stats={stats} />

      {/* 3. Campaign Catalog with Interactive Filtering */}
      <CampaignGrid initialCampaigns={campaigns} />

      {/* 4. Trust & Transparency Pillars */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-xs font-bold tracking-wider text-sosmas-purple uppercase">
              STANDAR AKUNTABILITAS TINGGI
            </h2>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Mengapa Berdonasi Melalui Sosmas BEM Unsri?
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-sosmas-amber-dark">
                <Receipt className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                100% Bukti Nota Terbuka
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Setiap rupiah yang dibelanjakan untuk bantuan langsung diunggah beserta bukti kuitansi yang dapat diaudit publik.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-sosmas-purple">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Relawan Terjun ke Lokasi
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Bantuan disalurkan langsung oleh tim relawan mahasiswa BEM KM Unsri yang membuka posko di titik bencana.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                E-Sertifikat Kebaikan Resmi
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Setiap donatur langsung mendapatkan tanda penghargaan e-sertifikat resmi ber-nomor register dari BEM KM Unsri.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Pilihan Donasi Anonim
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Mendukung penuh opsi &quot;Hamba Allah&quot; bagi Anda yang ingin berbuat kebaikan dengan menjaga privasi identitas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Live Stream of Donor Prayers */}
      <PrayerWallStream prayers={prayers} />
    </div>
  );
}

