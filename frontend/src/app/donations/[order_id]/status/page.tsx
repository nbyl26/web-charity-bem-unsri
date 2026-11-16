"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import confetti from "canvas-confetti";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle,
  Clock,
  Copy,
  Download,
  Share2,
  UploadCloud,
  Loader2,
  AlertCircle,
  Building2,
  Heart,
  ArrowLeft,
  FileCheck,
  ShieldCheck,
} from "lucide-react";
import { api, API_BASE_URL } from "@/lib/api";
import { formatRupiah, formatDate } from "@/lib/utils";
import type { DonationStatusResponse } from "@/types";

export default function DonationStatusPage() {
  const params = useParams();
  const orderId = (params?.order_id as string) || "";

  const [statusData, setStatusData] = useState<DonationStatusResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  // Upload proof state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Confetti trigger flag
  const [hasCelebrated, setHasCelebrated] = useState(false);

  const fetchStatus = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const res = await api.getDonationStatus(orderId);
      setStatusData(res);

      if (res.payment_status === "PAID" && !hasCelebrated) {
        setHasCelebrated(true);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FFBD36", "#3D0066", "#790000", "#10B981"],
        });
      }
    } catch (err) {
      console.error("Error fetching donation status:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!orderId) return;
    fetchStatus(true);

    // Auto poll status every 5 seconds if still pending
    const interval = setInterval(() => {
      if (
        statusData?.payment_status === "PENDING" ||
        statusData?.payment_status === "WAITING_VERIFICATION" ||
        !statusData
      ) {
        fetchStatus(false);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId, statusData?.payment_status]);

  const handleCopy = (text: string, type: "account" | "amount") => {
    navigator.clipboard.writeText(text);
    if (type === "account") {
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } else {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    }
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    setUploadError(null);
    try {
      // 1. Upload image to backend
      const uploadRes = await api.uploadFile(uploadFile);
      // 2. Attach proof to donation order
      await api.uploadTransferProof(orderId, uploadRes.url);
      setUploadSuccess(true);
      fetchStatus(false);
    } catch (err: any) {
      setUploadError(err.message || "Gagal mengunggah bukti transfer");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-4">
        <Loader2 className="h-10 w-10 animate-spin text-sosmas-amber" />
        <p className="mt-4 text-sm font-semibold text-slate-600">
          Memuat status transaksi donasi...
        </p>
      </div>
    );
  }

  if (!statusData) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h2 className="mt-4 text-xl font-bold text-sosmas-ink">
          Transaksi Tidak Ditemukan
        </h2>
        <p className="mt-2 text-xs text-slate-500">
          Order ID #{orderId} tidak terdaftar pada sistem donasi Sosmas BEM Unsri.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sosmas-purple px-5 py-2.5 text-xs font-bold text-white hover:bg-sosmas-purple-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const isPaid = statusData.payment_status === "PAID";
  const isWaiting = statusData.payment_status === "WAITING_VERIFICATION";
  const isPending = statusData.payment_status === "PENDING";
  const isRejected = statusData.payment_status === "REJECTED";
  const isExpired = statusData.payment_status === "EXPIRED";
  const isManual = statusData.payment_method.startsWith("MANUAL");

  const BANK_ACCOUNTS: Record<
    string,
    { bank_name: string; account_number: string; account_holder: string }
  > = {
    MANUAL_BSI: {
      bank_name: "Bank Syariah Indonesia (BSI)",
      account_number: "7182938475",
      account_holder: "Sosmas BEM KM Unsri",
    },
    MANUAL_MANDIRI: {
      bank_name: "Bank Mandiri",
      account_number: "1120019283746",
      account_holder: "BEM KM Universitas Sriwijaya",
    },
    MANUAL_BCA: {
      bank_name: "Bank Central Asia (BCA)",
      account_number: "8920192831",
      account_holder: "Bendahara Sosmas Unsri",
    },
    MANUAL_BRI: {
      bank_name: "Bank Rakyat Indonesia (BRI)",
      account_number: "005901029384501",
      account_holder: "Sosmas Sriwijaya Peduli",
    },
  };

  const bankInfo =
    BANK_ACCOUNTS[statusData.payment_method] || BANK_ACCOUNTS.MANUAL_BSI;

  const storedQr =
    typeof window !== "undefined"
      ? sessionStorage.getItem(`sosmas_qr_${orderId}`)
      : null;

  return (
    <div className="min-h-screen bg-sosmas-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        {/* Top Header Card */}
        <div className="overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-white shadow-xl">
          {/* Status Header */}
          <div
            className={`p-6 text-center text-white ${
              isPaid
                ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                : isWaiting
                ? "bg-gradient-to-br from-blue-600 to-indigo-700"
                : isRejected || isExpired
                ? "bg-sosmas-maroon"
                : "bg-sosmas-purple-deep"
            }`}
          >
            {isPaid ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
                <CheckCircle className="h-10 w-10 text-emerald-200" />
              </div>
            ) : isWaiting ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
                <Clock className="h-10 w-10 text-blue-200" />
              </div>
            ) : isRejected || isExpired ? (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                <AlertCircle className="h-10 w-10 text-sosmas-amber" />
              </div>
            ) : (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sosmas-amber text-sosmas-purple-deep">
                <Heart className="h-8 w-8 fill-sosmas-purple-deep" />
              </div>
            )}

            <h1 className="headline mt-4 text-3xl sm:text-4xl">
              {isPaid
                ? "Donasi Berhasil Diterima!"
                : isWaiting
                ? "Menunggu Verifikasi Panitia"
                : isRejected
                ? "Bukti Transfer Ditolak"
                : isExpired
                ? "Batas Waktu Pembayaran Habis"
                : "Menunggu Pembayaran"}
            </h1>
            <p className="mt-1 text-xs text-slate-200">
              Order ID: <span className="font-mono font-bold text-white">{orderId}</span>
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Campaign Summary Box */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Tujuan Penyaluran Donasi
              </span>
              <p className="mt-1 text-sm font-bold text-sosmas-ink">
                {statusData.campaign_title}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-3 text-xs">
                <span className="text-slate-500">Nominal Donasi:</span>
                <span className="text-base font-extrabold text-sosmas-purple-deep">
                  {formatRupiah(statusData.amount)}
                </span>
              </div>
            </div>

            {/* 1. STATE: PAID (SUKSES) */}
            {isPaid && (
              <div className="space-y-6 animate-fadeIn">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                  <p className="text-xs font-bold text-emerald-900">
                    Jazakumullah Khairan Katsiran 💛
                  </p>
                  <p className="mt-1 text-xs text-emerald-700 leading-relaxed">
                    {statusData.thank_you_message ||
                      "Terima kasih atas kebaikan dan kepedulian Anda. Dana donasi telah tercatat di kas resmi Sosmas BEM KM Unsri."}
                  </p>
                </div>

                {/* E-Certificate Download Banner */}
                <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <FileCheck className="h-6 w-6 text-sosmas-amber-dark shrink-0 mt-1" />
                    <div>
                      <h4 className="text-sm font-bold text-amber-950">
                        E-Sertifikat Donasi Resmi
                      </h4>
                      <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                        Tanda apresiasi resmi ber-nomor register dari Departemen Sosial Masyarakat BEM KM Unsri.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <a
                          href={`${API_BASE_URL}/donations/${orderId}/certificate`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 btn-primary px-4 py-2.5 text-xs"
                        >
                          <Download className="h-4 w-4" />
                          Unduh E-Sertifikat (PDF/SVG)
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Share Button */}
                <button
                  type="button"
                  onClick={() => {
                    const shareText = `Saya telah berdonasi untuk "${statusData.campaign_title}" melalui Sosmas BEM KM Unsri. Mari bersama bantu saudara kita!`;
                    if (navigator.share) {
                      navigator.share({
                        title: "Sosmas Peduli Unsri",
                        text: shareText,
                        url: window.location.href,
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      alert("Tautan donasi berhasil disalin!");
                    }
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-sosmas-purple-deep/15 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  <Share2 className="h-4 w-4 text-sosmas-purple" />
                  Bagikan ke Instagram Story / WhatsApp
                </button>
              </div>
            )}

            {/* 2. STATE: PENDING (QRIS) */}
            {isPending && statusData.payment_method === "QRIS" && (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-white p-6 shadow-sm">
                  <div className="rounded-lg border-2 border-sosmas-purple-deep/15 p-3 bg-white shadow-inner">
                    <QRCodeSVG
                      value={
                        storedQr ||
                        `00020101021226540014ID.LINKAJA.WWW0118936009110000000000520458125303360540${statusData.amount}5802ID5913BEM KM UNSRI6009INDONESIA62070703A016304${orderId.slice(-4)}`
                      }
                      size={200}
                    />
                  </div>
                  <p className="mt-3 text-xs font-bold text-slate-800">
                    Scan Menggunakan Semua Aplikasi Bank / E-Wallet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    BCA, Mandiri, BRI, BNI, GoPay, OVO, Dana, LinkAja, ShopeePay
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl p-3">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>Selesaikan pembayaran dalam 15 menit. Halaman ini akan otomatis diperbarui.</span>
                </div>

                <button
                  type="button"
                  onClick={() => fetchStatus(true)}
                  disabled={refreshing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  {refreshing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Saya Sudah Membayar (Cek Status)"
                  )}
                </button>
              </div>
            )}

            {/* 3. STATE: PENDING / REJECTED (TRANSFER MANUAL REKENING SOSMAS) */}
            {(isPending || isRejected) && isManual && (
              <div className="space-y-6">
                {isRejected && (
                  <div className="rounded-xl border-2 border-red-200 bg-red-50 p-4 text-xs text-red-800">
                    <p className="font-bold">Alasan Penolakan Panitia:</p>
                    <p className="mt-1">
                      {statusData.rejection_reason ||
                        "Bukti transfer belum dapat divalidasi. Silakan unggah ulang bukti transfer yang jelas."}
                    </p>
                  </div>
                )}
                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sosmas-purple text-sosmas-amber">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-sosmas-purple-deep">
                        Rekening Resmi Sosmas BEM KM Unsri
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {bankInfo.bank_name}
                      </p>
                    </div>
                  </div>

                  {/* Account Numbers Box */}
                  <div className="space-y-2 border-t border-purple-200/60 pt-3">
                    <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-purple-100">
                      <div>
                        <p className="text-[10px] text-slate-400">
                          Nomor Rekening ({bankInfo.bank_name})
                        </p>
                        <p className="text-sm font-mono font-bold text-sosmas-ink">
                          {bankInfo.account_number}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          a.n. {bankInfo.account_holder}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(bankInfo.account_number, "account")}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                      >
                        {copiedAccount ? "Tersalin!" : "Salin"}
                      </button>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-purple-100">
                      <div>
                        <p className="text-[10px] text-slate-400">Nominal Transfer Tepat</p>
                        <p className="text-sm font-mono font-bold text-sosmas-purple-deep">
                          {formatRupiah(statusData.amount)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(statusData.amount.toString(), "amount")}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                      >
                        {copiedAmount ? "Tersalin!" : "Salin Nominal"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload Transfer Proof Form */}
                <form
                  onSubmit={handleUploadProof}
                  className="rounded-lg border-2 border-sosmas-purple-deep/15 p-5 space-y-4 bg-white"
                >
                  <h4 className="text-xs font-bold text-sosmas-ink uppercase tracking-wider">
                    Unggah Bukti Transfer
                  </h4>

                  {uploadError && (
                    <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
                      {uploadError}
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setUploadFile(e.target.files[0]);
                      }
                    }}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                  />

                  <button
                    type="submit"
                    disabled={!uploadFile || uploading}
                    className="flex w-full items-center justify-center gap-2 btn-primary py-3 text-xs disabled:opacity-50"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Mengunggah Bukti...
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-4 w-4" />
                        Kirim Bukti Transfer
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* 4. STATE: WAITING_VERIFICATION */}
            {isWaiting && (
              <div className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 text-center">
                <p className="text-xs font-bold text-blue-900">
                  Bukti Transfer Telah Berhasil Dikirimkan
                </p>
                <p className="text-xs text-blue-800 leading-relaxed">
                  Panitia Sosmas BEM Unsri sedang memvalidasi mutasi bank Anda.
                  Setelah disetujui, e-sertifikat akan langsung aktif di halaman ini.
                </p>
                <button
                  type="button"
                  onClick={() => fetchStatus(true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                >
                  {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh Status"}
                </button>
              </div>
            )}

            {/* 5. STATE: EXPIRED */}
            {isExpired && (
              <div className="space-y-4 rounded-xl border-2 border-amber-200 bg-amber-50/70 p-5 text-center">
                <p className="text-xs font-bold text-amber-950">
                  Transaksi Ini Telah Kedaluwarsa
                </p>
                <p className="text-xs text-amber-900 leading-relaxed">
                  Batas waktu pembayaran telah berakhir. Jika Anda masih ingin berdonasi, silakan buat transaksi baru melalui halaman kampanye.
                </p>
                <Link
                  href={`/campaigns/${statusData.campaign_slug || ""}`}
                  className="btn-primary inline-flex px-5 py-2.5 text-xs"
                >
                  Buat Donasi Baru
                </Link>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
              <Link
                href={`/campaigns/${statusData.campaign_slug || ""}`}
                className="font-bold text-slate-600 hover:text-sosmas-purple flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Kampanye
              </Link>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <ShieldCheck className="h-4 w-4" />
                Resmi BEM Unsri
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

