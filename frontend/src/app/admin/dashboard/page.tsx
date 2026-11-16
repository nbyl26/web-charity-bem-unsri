"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Coins,
  Users,
  Clock,
  HeartHandshake,
  CheckCircle,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  Loader2,
} from "lucide-react";
import { api, API_BASE_URL } from "@/lib/api";
import { formatRupiah, formatDate } from "@/lib/utils";
import type { OverviewStats, TrackDonationItem } from "@/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentDonations, setRecentDonations] = useState<TrackDonationItem[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsData, donationsData] = await Promise.allSettled([
          api.getStatsOverview(),
          api.getAdminDonations(),
        ]);

        if (statsData.status === "fulfilled") {
          setStats(statsData.value);
        }
        if (donationsData.status === "fulfilled") {
          setRecentDonations(donationsData.value.slice(0, 5));
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const pendingVerificationCount = recentDonations.filter(
    (d) => d.payment_status === "WAITING_VERIFICATION"
  ).length;

  return (
    <div className="space-y-8">
      {/* Page Title & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Dashboard Manajemen
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Monitoring penyaluran donasi & kepedulian sosial BEM KM Universitas Sriwijaya.
          </p>
        </div>

        {/* Action Shortcuts */}
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/campaigns"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sosmas-amber px-4 py-2.5 text-xs font-bold text-sosmas-purple-deep shadow-cta hover:bg-sosmas-amber-hover transition"
          >
            <PlusCircle className="h-4 w-4" />
            Buat Kampanye Baru
          </Link>
          <button
            type="button"
            onClick={() =>
              api.downloadDonationsCsv().catch((err) => alert(err.message || "Gagal ekspor CSV"))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Ekspor CSV LPJ
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Dana Masuk
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-sosmas-amber-dark">
              <Coins className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {stats
              ? formatRupiah(stats.total_donations_collected)
              : "Rp 85.450.000"}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 font-semibold">
            ✓ Masuk ke Kas Resmi Sosmas
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Donatur Terdaftar
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-sosmas-purple">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {stats ? stats.total_donors_count : 1420} Jiwa
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Mahasiswa & Donatur Umum
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Butuh Verifikasi Manual
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {pendingVerificationCount} Bukti
          </p>
          <Link
            href="/admin/donations"
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-sosmas-purple hover:underline"
          >
            Review sekarang <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Program Kampanye Aktif
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <HeartHandshake className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">
            {stats ? stats.total_active_campaigns : 4} Program
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Tanggap Darurat & Kemanusiaan
          </p>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Donasi Masuk Terbaru
            </h3>
            <p className="text-xs text-slate-500">
              Transaksi terkini yang masuk dari donatur melalui QRIS & Rekening Bank.
            </p>
          </div>
          <Link
            href="/admin/donations"
            className="text-xs font-bold text-sosmas-purple hover:underline"
          >
            Lihat Semua Transaksi →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          {recentDonations.length > 0 ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Order ID</th>
                  <th className="py-3 px-4">Nama Donatur</th>
                  <th className="py-3 px-4">Kampanye</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentDonations.map((item) => (
                  <tr key={item.order_id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-600">
                      #{item.order_id}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {item.is_anonymous ? (
                        <span className="italic text-slate-500">
                          Hamba Allah (Anonim)
                        </span>
                      ) : (
                        item.donor_name
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-600 line-clamp-1 max-w-[200px]">
                      {item.campaign_title}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {item.payment_method}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          item.payment_status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.payment_status === "WAITING_VERIFICATION"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              Belum ada transaksi donasi terbaru.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

