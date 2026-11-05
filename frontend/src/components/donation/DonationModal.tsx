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
      onClose();
      router.push(`/donations/${res.order_id}/status`);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memproses donasi, silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl border border-purple-900/10 bg-white p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-sosmas-amber-dark">
            <Heart className="h-6 w-6 fill-sosmas-amber-dark" />
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-900 sm:text-xl">
            Donasi Peduli Sesama
          </h2>
          <p className="line-clamp-1 text-xs text-slate-500 font-medium mt-0.5">
            {campaignTitle}
          </p>

          {/* Stepper Progress */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? "w-8 bg-sosmas-amber"
                    : s < step
                    ? "w-4 bg-sosmas-purple"
                    : "w-4 bg-slate-200"
                }`}
              />
            ))}
          </div>
        </div>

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
                  className={`rounded-xl py-3 px-2 text-xs font-bold transition-all border ${
                    amount === val && !customAmountStr
                      ? "border-sosmas-amber bg-amber-50/80 text-sosmas-purple-deep shadow-sm ring-2 ring-sosmas-amber/30"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm font-bold text-slate-900 focus:border-sosmas-purple focus:outline-none focus:ring-1 focus:ring-sosmas-purple"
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sosmas-amber py-3.5 text-sm font-bold text-sosmas-purple-deep shadow-cta hover:bg-sosmas-amber-hover transition"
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
                  className="mt-1 w-full rounded-xl border border-slate-200 py-2.5 px-3.5 text-xs text-slate-900 focus:border-sosmas-purple focus:outline-none focus:ring-1 focus:ring-sosmas-purple"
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
                  className="mt-1 w-full rounded-xl border border-slate-200 py-2.5 px-3.5 text-xs text-slate-900 focus:border-sosmas-purple focus:outline-none"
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
                  className="mt-1 w-full rounded-xl border border-slate-200 py-2.5 px-3.5 text-xs text-slate-900 focus:border-sosmas-purple focus:outline-none"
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
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:border-sosmas-purple focus:outline-none"
              />
            </div>

            {/* Stepper Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sosmas-amber py-3 text-sm font-bold text-sosmas-purple-deep shadow-cta hover:bg-sosmas-amber-hover transition"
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
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-all ${
                  paymentMethod === "QRIS"
                    ? "border-sosmas-purple bg-purple-50/50 shadow-sm ring-1 ring-sosmas-purple"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-sosmas-purple">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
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
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-all ${
                  paymentMethod === "MANUAL_BSI"
                    ? "border-sosmas-purple bg-purple-50/50 shadow-sm ring-1 ring-sosmas-purple"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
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
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-all ${
                  paymentMethod === "MANUAL_MANDIRI"
                    ? "border-sosmas-purple bg-purple-50/50 shadow-sm ring-1 ring-sosmas-purple"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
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
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sosmas-amber py-3.5 text-sm font-bold text-sosmas-purple-deep shadow-cta hover:bg-sosmas-amber-hover transition disabled:opacity-50"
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

        <div className="mt-5 border-t border-slate-100 pt-3 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          100% Amanah & Tersalurkan Langsung ke Penerima Manfaat
        </div>
      </div>
    </div>
  );
}

