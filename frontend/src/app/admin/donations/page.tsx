"use client";

import React, { useEffect, useState } from "react";
import {
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  Eye,
  Loader2,
  X,
  AlertCircle,
  Building2,
  Filter,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatRupiah, formatDate } from "@/lib/utils";
import type { TrackDonationItem } from "@/types";

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<TrackDonationItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Verification modal state
  const [selectedDonation, setSelectedDonation] =
    useState<TrackDonationItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminDonations(
        filterStatus === "all" ? undefined : filterStatus
      );
      setDonations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, [filterStatus]);

  const handleVerify = async (action: "approve" | "reject") => {
    if (!selectedDonation) return;
    if (action === "reject" && !rejectionReason.trim()) {
      setActionError("Wajib mengisi alasan penolakan jika menolak bukti transfer.");
      return;
    }

    setVerifying(true);
    setActionError(null);
    try {
      await api.verifyManualDonation(
        selectedDonation.order_id,
        action,
        action === "reject" ? rejectionReason.trim() : undefined
      );
      setSelectedDonation(null);
      setRejectionReason("");
      fetchDonations();
    } catch (err: any) {
      setActionError(err.message || "Gagal memproses verifikasi");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Export CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Verifikasi Donasi & Laporan LPJ
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Validasi mutasi transfer rekening manual Sosmas dan ekspor rekapan data donasi resmi.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            api.downloadDonationsCsv().catch((err) => alert(err.message || "Gagal ekspor CSV"))
          }
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Unduh Berkas CSV (LPJ BEM)
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "Semua Transaksi" },
          { id: "WAITING_VERIFICATION", label: "Butuh Verifikasi Manual" },
          { id: "PAID", label: "Lunas / Terverifikasi" },
          { id: "PENDING", label: "Pending" },
          { id: "REJECTED", label: "Ditolak" },
          { id: "EXPIRED", label: "Kedaluwarsa" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              filterStatus === tab.id
                ? "bg-sosmas-purple text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Donations Table */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex py-12 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-sosmas-amber" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Order ID & Waktu</th>
                  <th className="py-3 px-4">Nama Donatur</th>
                  <th className="py-3 px-4">Kampanye</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Metode Bayar</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center rounded-r-xl">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.map((item) => {
                  const isPaid = item.payment_status === "PAID";
                  const isWaiting =
                    item.payment_status === "WAITING_VERIFICATION";

                  return (
                    <tr key={item.order_id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-slate-700">
                          #{item.order_id}
                        </span>
                        <p className="text-[10px] text-slate-400">
                          {formatDate(item.created_at)}
                        </p>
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
                      <td className="py-3.5 px-4 font-medium text-slate-600 max-w-xs truncate">
                        {item.campaign_title}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-sosmas-purple-deep whitespace-nowrap">
                        {formatRupiah(item.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {item.payment_method}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800"
                              : isWaiting
                              ? "bg-blue-100 text-blue-800 animate-pulse"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.payment_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => setSelectedDonation(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                        >
                          <Eye className="h-3 w-3" />
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Review & Verifikasi Manual */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => setSelectedDonation(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">
              Review Transaksi #{selectedDonation.order_id}
            </h3>
            <p className="text-xs text-slate-500">
              Validasi bukti transfer terhadap nominal donasi.
            </p>

            {actionError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nama Donatur:</span>
                <span className="font-bold text-slate-900">
                  {selectedDonation.is_anonymous
                    ? "Hamba Allah (Anonim)"
                    : selectedDonation.donor_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominal Transfer:</span>
                <span className="font-extrabold text-sosmas-purple-deep">
                  {formatRupiah(selectedDonation.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Pembayaran:</span>
                <span className="font-bold text-slate-900">
                  {selectedDonation.payment_method}
                </span>
              </div>
            </div>

            {/* Proof of Transfer Image */}
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-700">
                Foto Bukti Transfer Donatur:
              </p>
              {selectedDonation.proof_image_url ? (
                <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200">
                  <img
                    src={selectedDonation.proof_image_url}
                    alt="Bukti Transfer"
                    className="max-h-72 w-full object-contain bg-slate-100"
                  />
                </div>
              ) : (
                <div className="mt-2 rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                  Donatur belum mengunggah foto bukti transfer atau transaksi dibayar via QRIS otomatis.
                </div>
              )}
            </div>

            {/* Rejection input */}
            <div className="mt-4">
              <label className="text-xs font-medium text-slate-600">
                Catatan Penolakan (Hanya jika transfer tidak valid)
              </label>
              <input
                type="text"
                placeholder="Contoh: Bukti mutasi tidak ditemukan di rekening BSI"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs"
              />
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setSelectedDonation(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleVerify("reject")}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                Tolak
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() => handleVerify("approve")}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1.5"
              >
                {verifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Setujui & Terbitkan Sertifikat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

