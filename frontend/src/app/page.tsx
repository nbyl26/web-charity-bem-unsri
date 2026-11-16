import React from "react";
import { api } from "@/lib/api";
import { HeroEmergency } from "@/components/home/HeroEmergency";
import { StatsOverview } from "@/components/home/StatsOverview";
import { CampaignGrid } from "@/components/home/CampaignGrid";
import { PrayerWallStream } from "@/components/home/PrayerWallStream";
import { DocumentationGallery } from "@/components/home/DocumentationGallery";
import { SectionHeading } from "@/components/brand/SectionHeading";
import { SongketStar } from "@/components/brand/Songket";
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

  const pillars = [
    {
      title: "Nota Terbuka",
      body: "Setiap pengeluaran diunggah beserta foto kuitansi yang bisa dicek publik di tab Transparansi Dana.",
    },
    {
      title: "Relawan Turun Langsung",
      body: "Bantuan diantar sendiri oleh relawan mahasiswa BEM KM Unsri ke posko dan titik terdampak.",
    },
    {
      title: "E-Sertifikat Resmi",
      body: "Donatur mendapat e-sertifikat bernomor register dari Departemen Sosmas BEM KM Unsri.",
    },
    {
      title: "Bisa Anonim",
      body: "Pilih opsi \u201CHamba Allah\u201D bila ingin berbagi tanpa menampilkan nama.",
    },
  ];

  return (
    <div className="flex flex-col">
      <HeroEmergency emergencyCampaign={emergencyCampaign} />
      <StatsOverview stats={stats} />
      <CampaignGrid initialCampaigns={campaigns} />

      {/* Kenapa Sosmas */}
      <section className="border-y-2 border-sosmas-purple-deep bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading
                script="Amanah & transparan"
                title="Kenapa Lewat Sosmas?"
                description="Kami percaya kepercayaan donatur dijaga dengan keterbukaan, bukan janji."
              />
              <SongketStar className="mt-8 hidden h-24 w-24 lg:block" />
            </div>
            <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-sosmas-purple-deep sm:grid-cols-2 lg:col-span-8">
              {pillars.map((p, i) => (
                <li key={p.title} className="bg-sosmas-cream p-7">
                  <span className="headline text-5xl text-sosmas-amber [-webkit-text-stroke:1.5px_#3D0066]">
                    0{i + 1}
                  </span>
                  <h3 className="headline mt-4 text-2xl text-sosmas-purple-deep">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-sosmas-ink/70">{p.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <DocumentationGallery />
      <PrayerWallStream prayers={prayers} />
    </div>
  );
}
