"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Heart,
  Loader2,
  FileCheck,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatRupiah, formatDate } from "@/lib/utils";
import type { TrackDonationItem } from "@/types";

export default function TrackDonationPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<TrackDonationItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      const data = await api.trackDonations(query.trim());
      setResults(data);
    } catch (err: any) {
      setErrorMsg(
        err.message || "Gagal melakukan pencarian riwayat donasi. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sosmas-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Header Title */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-sosmas-amber-dark">
            <Search className="h-6 w-6" />
          </div>
          <h1 className="headline text-4xl text-sosmas-purple sm:text-5xl">
            Lacak Donasi Saya
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Membuka donasi dari browser Instagram dan tertutup? Masukkan
            <strong> Nomor WhatsApp</strong>, <strong>Email</strong>, atau{" "}
            <strong>Order ID</strong> untuk mengambil kembali bukti kuitansi & e-sertifikat Anda.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="mt-8 rounded-xl border-2 border-sosmas-purple-deep bg-white p-6 shadow-card sm:p-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Cari Riwayat Transaksi
              </label>
              <div className="relative mt-2">
                <input
                  type="text"
                  placeholder="Contoh: 08123456789 / nama@email.com / ORD-xxxx"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-lg border-2 border-sosmas-purple-deep/15 py-3.5 pl-4 pr-12 text-sm text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none focus:ring-1 focus:ring-sosmas-purple"
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-sosmas-amber p-2 text-sosmas-purple-deep hover:bg-sosmas-amber-hover transition disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Search className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Error Notice */}
          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Results List */}
          {hasSearched && !loading && (
            <div className="mt-8 space-y-4 border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Hasil Pencarian:</span>
                <span className="font-bold text-sosmas-ink">
                  {results.length} Donasi Ditemukan
                </span>
              </div>

              {results.length > 0 ? (
                <div className="space-y-3">
                  {results.map((item) => {
                    const isPaid = item.payment_status === "PAID";
                    const isWaiting =
                      item.payment_status === "WAITING_VERIFICATION";

                    return (
                      <div
                        key={item.order_id}
                        className="rounded-lg border-2 border-sosmas-purple-deep/15 bg-slate-50/50 p-4 transition-all hover:bg-slate-50 hover:shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-slate-600">
                            #{item.order_id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              isPaid
                                ? "bg-emerald-100 text-emerald-800"
                                : isWaiting
                                ? "bg-blue-100 text-blue-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {isPaid
                              ? "LUNAS / BERHASIL"
                              : isWaiting
                              ? "MENUNGGU VERIFIKASI"
                              : "PENDING"}
                          </span>
                        </div>

                        <h4 className="mt-2 text-sm font-bold text-sosmas-ink">
                          {item.campaign_title}
                        </h4>

                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-slate-500">
                            {formatDate(item.created_at)}
                          </span>
                          <span className="text-sm font-black text-sosmas-purple-deep">
                            {formatRupiah(item.amount)}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-200/60 pt-3">
                          <span className="text-[11px] text-slate-500">
                            Donatur:{" "}
                            <strong>
                              {item.is_anonymous ? "Hamba Allah" : item.donor_name}
                            </strong>
                          </span>
                          <Link
                            href={`/donations/${item.order_id}/status`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-sosmas-purple hover:underline"
                          >
                            Buka Bukti & Sertifikat
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-500 space-y-2">
                  <AlertCircle className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="text-xs font-bold text-slate-700">
                    Tidak Ditemukan Riwayat Donasi
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Pastikan nomor WhatsApp atau email yang dimasukkan sama persis dengan yang Anda isi saat melakukan checkout.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Feature highlight */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Smartphone className="h-4 w-4 text-sosmas-amber-dark" />
          <span>Terintegrasi dengan sistem pelacakan otomatis Instagram In-App Browser</span>
        </div>
      </div>
    </div>
  );
}

