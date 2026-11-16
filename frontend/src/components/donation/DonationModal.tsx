"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Heart,
  ShieldCheck,
  QrCode,
  Building2,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
  campaignTitle: string;
}

const PRESET_AMOUNTS = [10000, 25000, 50000, 100000, 250000];

export function DonationModal({
  isOpen,
  onClose,
  campaignId,
  campaignTitle,
}: DonationModalProps) {
  const router = useRouter();

  // Step state (1: Nominal, 2: Info & Doa, 3: Metode Pembayaran)
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form states
  const [amount, setAmount] = useState<number>(50000);
  const [customAmountStr, setCustomAmountStr] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [donorPhone, setDonorPhone] = useState<string>("");
  const [prayerMessage, setPrayerMessage] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");

  // Submission states
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectPreset = (val: number) => {
    setAmount(val);
    setCustomAmountStr("");
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, "");
    setCustomAmountStr(rawVal);
    const num = parseInt(rawVal, 10);
    if (!isNaN(num)) {
      setAmount(num);
    } else {
      setAmount(0);
    }
  };

  const validateStep1 = () => {
    if (amount < 10000) {
      setErrorMsg("Nominal donasi minimal Rp 10.000");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const validateStep2 = () => {
    if (!isAnonymous && !donorName.trim()) {
      setErrorMsg("Silakan isi nama donatur atau pilih opsi 'Hamba Allah'");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload = {
        campaign_id: campaignId,
        amount: amount,
        donor_name: isAnonymous ? "Hamba Allah" : donorName.trim(),
        is_anonymous: isAnonymous,
        donor_email: donorEmail.trim() || undefined,
        donor_phone: donorPhone.trim() || undefined,
        prayer_message: prayerMessage.trim() || undefined,
        payment_method: paymentMethod,
      };

      const res = await api.createDonation(payload);
      if (typeof window !== "undefined" && res.qr_string) {
        sessionStorage.setItem(`sosmas_qr_${res.order_id}`, res.qr_string);
      }
      onClose();
      router.push(`/donations/${res.order_id}/status`);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memproses donasi, silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-sosmas-purple-deep/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Formulir donasi"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-sosmas-cream shadow-block">
        {/* Modal Header */}
        <div className="relative bg-sosmas-purple-deep px-6 pb-5 pt-6 text-sosmas-cream sm:px-8">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-md border-2 border-sosmas-cream/30 p-1.5 text-sosmas-cream/80 transition hover:border-sosmas-amber hover:text-sosmas-amber"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="subhead text-2xl text-sosmas-amber">Peduli sesama,</p>
          <h2 className="headline mt-1 text-3xl">Donasi Sekarang</h2>
          <p className="mt-1 line-clamp-1 pr-8 text-xs text-sosmas-cream/60">{campaignTitle}</p>

          {/* Stepper */}
          <ol className="mt-5 grid grid-cols-3 gap-2 text-[10px] font-bold uppercase tracking-wider">
            {["Nominal", "Data & Doa", "Pembayaran"].map((label, i) => {
              const s = i + 1;
              return (
                <li key={label}>
                  <div
                    className={`h-1.5 rounded-sm ${
                      s <= step ? "bg-sosmas-amber" : "bg-sosmas-cream/20"
                    }`}
                  />
                  <span className={`mt-1.5 block ${s === step ? "text-sosmas-amber" : "text-sosmas-cream/50"}`}>
                    {s}. {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="p-6 sm:p-8 sm:pt-2">

        {/* Error Alert */}
        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: PILIH NOMINAL */}
        {step === 1 && (
          <div className="mt-6 space-y-4">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              1. Pilih Nominal Bantuan
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {PRESET_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelectPreset(val)}
                  className={`rounded-lg py-3 px-2 text-xs font-bold transition-all border-2 ${
                    amount === val && !customAmountStr
                      ? "border-sosmas-purple-deep bg-sosmas-amber text-sosmas-purple-deep"
                      : "border-sosmas-purple-deep/15 bg-white text-sosmas-ink hover:border-sosmas-purple-deep"
                  }`}
                >
                  {formatRupiah(val)}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="text-xs font-medium text-slate-500">
                Atau masukkan nominal lainnya:
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-slate-400">
                  Rp
                </span>
                <input
                  type="text"
                  placeholder="Contoh: 150000"
                  value={customAmountStr}
                  onChange={handleCustomAmountChange}
                  className="w-full rounded-lg border-2 border-sosmas-purple-deep/15 py-3 pl-10 pr-4 text-sm font-bold text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none focus:ring-1 focus:ring-sosmas-purple"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Minimal donasi: Rp 10.000
              </p>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="flex w-full items-center justify-center gap-2 btn-primary py-3.5"
              >
                Lanjutkan
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: DATA DIRI & DOA */}
        {step === 2 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. Data Donatur & Doa
              </label>
              <span className="text-xs font-bold text-sosmas-amber-dark">
                {formatRupiah(amount)}
              </span>
            </div>

            {/* Anonymous Toggle */}
            <div className="flex items-center justify-between rounded-xl border border-purple-100 bg-purple-50/50 p-3.5">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-sosmas-purple" />
                <div>
                  <p className="text-xs font-bold text-sosmas-purple-deep">
                    Donasi Anonim (Hamba Allah)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Nama Anda tidak akan ditampilkan ke publik
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sosmas-purple focus:ring-sosmas-purple"
              />
            </div>

            {/* Donor Name */}
            {!isAnonymous && (
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Nama Anda"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="mt-1 w-full rounded-lg border-2 border-sosmas-purple-deep/15 py-2.5 px-3.5 text-xs text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none focus:ring-1 focus:ring-sosmas-purple"
                />
              </div>
            )}

            {/* Contact details for e-certificate */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700">
                  WhatsApp (Opsional)
                </label>
                <input
                  type="tel"
                  placeholder="0812xxxx"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border-2 border-sosmas-purple-deep/15 py-2.5 px-3.5 text-xs text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  placeholder="email@anda.com"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border-2 border-sosmas-purple-deep/15 py-2.5 px-3.5 text-xs text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none"
                />
              </div>
            </div>

            {/* Prayer textarea */}
            <div>
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-slate-700">
                  Tuliskan Doa & Dukungan
                </label>
                <span className="text-[10px] text-slate-400">
                  {prayerMessage.length}/280
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={280}
                placeholder="Semoga saudara-saudara kita lekas pulih dan diberikan ketabahan..."
                value={prayerMessage}
                onChange={(e) => setPrayerMessage(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-sosmas-purple-deep/15 p-3 text-xs text-sosmas-ink focus:border-sosmas-purple-deep focus:outline-none"
              />
            </div>

            {/* Stepper Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-sosmas-purple-deep/15 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="flex flex-1 items-center justify-center gap-2 btn-primary py-3"
              >
                Pilih Pembayaran
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PILIH METODE PEMBAYARAN */}
        {step === 3 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                3. Pilih Metode Pembayaran
              </label>
              <span className="text-xs font-bold text-sosmas-amber-dark">
                {formatRupiah(amount)}
              </span>
            </div>

            {/* Payment Options list */}
            <div className="space-y-2.5">
              {/* QRIS */}
              <label
                className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3.5 transition-all ${
                  paymentMethod === "QRIS"
                    ? "border-sosmas-purple-deep bg-sosmas-amber/20"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-sosmas-purple">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-sosmas-ink">
                      QRIS Instan (Rekomendasi)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      GoPay, OVO, Dana, ShopeePay, BCA, Mandiri, dll.
                    </p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment_method"
                  value="QRIS"
                  checked={paymentMethod === "QRIS"}
                  onChange={() => setPaymentMethod("QRIS")}
                  className="h-4 w-4 text-sosmas-purple"
                />
              </label>

              {/* Manual Transfer BSI Rekening Panitia */}
              <label
                className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3.5 transition-all ${
                  paymentMethod === "MANUAL_BSI"
                    ? "border-sosmas-purple-deep bg-sosmas-amber/20"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-sosmas-ink">
                      Transfer Bank BSI (Rekening Resmi Sosmas)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Upload bukti transfer manual setelah transfer
                    </p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment_method"
                  value="MANUAL_BSI"
                  checked={paymentMethod === "MANUAL_BSI"}
                  onChange={() => setPaymentMethod("MANUAL_BSI")}
                  className="h-4 w-4 text-sosmas-purple"
                />
              </label>

              {/* Manual Transfer Mandiri */}
              <label
                className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3.5 transition-all ${
                  paymentMethod === "MANUAL_MANDIRI"
                    ? "border-sosmas-purple-deep bg-sosmas-amber/20"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-sosmas-ink">
                      Transfer Bank Mandiri (Panitia Sosmas)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Upload bukti transfer manual setelah transfer
                    </p>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment_method"
                  value="MANUAL_MANDIRI"
                  checked={paymentMethod === "MANUAL_MANDIRI"}
                  onChange={() => setPaymentMethod("MANUAL_MANDIRI")}
                  className="h-4 w-4 text-sosmas-purple"
                />
              </label>
            </div>

            {/* Stepper Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={loading}
                className="flex items-center justify-center gap-1.5 rounded-lg border-2 border-sosmas-purple-deep/15 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 btn-primary py-3.5 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses Donasi...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Konfirmasi & Bayar {formatRupiah(amount)}
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t-2 border-dashed border-sosmas-purple-deep/15 pt-4 text-center text-[11px] text-sosmas-ink/55">
          <ShieldCheck className="h-3.5 w-3.5 text-sosmas-purple" />
          Disalurkan langsung oleh relawan Sosmas BEM KM Unsri
        </div>
        </div>
      </div>
    </div>
  );
}

