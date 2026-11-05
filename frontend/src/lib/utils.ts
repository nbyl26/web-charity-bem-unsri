import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format angka ke format mata uang Rupiah
 * Contoh: 50000 -> "Rp 50.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format tanggal Indonesia lengkap
 * Contoh: "2026-11-05" -> "5 November 2026"
 */
export function formatDate(dateString: string | Date): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Menghitung persentase donasi (maksimal visual 100% untuk progress bar)
 */
export function calculatePercentage(collected: number, target: number): number {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((collected / target) * 100));
}

/**
 * Label kategori kampanye yang ramah pengguna
 */
export function getCategoryLabel(category: string): string {
  switch (category) {
    case "tanggap_darurat":
      return "Tanggap Darurat";
    case "bencana":
      return "Bencana Alam";
    case "humanity_visit":
      return "Humanity Visit";
    case "sosial":
      return "Sosial Kemasyarakatan";
    default:
      return "Kemanusiaan";
  }
}

