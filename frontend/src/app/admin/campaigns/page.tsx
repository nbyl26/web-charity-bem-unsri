"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  Radio,
  Receipt,
  Trash2,
  Edit,
  ExternalLink,
  Loader2,
  X,
  AlertCircle,
  UploadCloud,
  CheckCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatRupiah, formatDate, getCategoryLabel } from "@/lib/utils";
import type {
  CampaignListItem,
  CampaignCategory,
  CampaignStatus,
  CreateCampaignInput,
} from "@/types";

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<CampaignListItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );

  // Create / Edit Campaign Form State
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] =
    useState<CampaignCategory>("tanggap_darurat");
  const [formStatus, setFormStatus] = useState<CampaignStatus>("active");
  const [formSummary, setFormSummary] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formTarget, setFormTarget] = useState<number>(50000000);
  const [formStartDate, setFormStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [formEndDate, setFormEndDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]
  );
  const [formIsEmergency, setFormIsEmergency] = useState(true);
  const [formExistingBanner, setFormExistingBanner] = useState<string>("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  // Post Update Form State
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateContent, setUpdateContent] = useState("");
  const [updateFile, setUpdateFile] = useState<File | null>(null);

  // Post Report Form State
  const [reportTitle, setReportTitle] = useState("");
  const [reportAmount, setReportAmount] = useState<number>(5000000);
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [reportNotes, setReportNotes] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);

  // Async submission state
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await api.getCampaigns({ limit: 100 });
      setCampaigns(res.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const openCreateModal = () => {
    setEditingCampaignId(null);
    setFormTitle("");
    setFormCategory("tanggap_darurat");
    setFormStatus("active");
    setFormSummary("");
    setFormDescription("");
    setFormTarget(50000000);
    setFormStartDate(new Date().toISOString().split("T")[0]);
    setFormEndDate(new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]);
    setFormIsEmergency(true);
    setFormExistingBanner("");
    setBannerFile(null);
    setActionError(null);
    setIsCreateModalOpen(true);
  };

  const openEditModal = async (camp: CampaignListItem) => {
    setEditingCampaignId(camp.id);
    setFormTitle(camp.title);
    setFormCategory(camp.category);
    setFormStatus(camp.status);
    setFormSummary(camp.summary);
    setFormDescription(camp.summary);
    setFormTarget(camp.target_amount);
    setFormIsEmergency(camp.is_emergency);
    setFormExistingBanner(camp.banner_image_url);
    setBannerFile(null);
    setActionError(null);
    setIsCreateModalOpen(true);
    try {
      const detail = await api.getCampaignBySlug(camp.slug);
      setFormDescription(detail.description || camp.summary);
      if (detail.start_date) setFormStartDate(detail.start_date.slice(0, 10));
      if (detail.end_date) setFormEndDate(detail.end_date.slice(0, 10));
    } catch {
      /* fallback ke ringkasan jika gagal fetch detail */
    }
  };

  // Handler Create / Edit Campaign
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError(null);
    try {
      let bannerUrl =
        formExistingBanner ||
        "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1200";
      if (bannerFile) {
        const uploadRes = await api.uploadFile(bannerFile);
        bannerUrl = uploadRes.url;
      }

      const input: CreateCampaignInput = {
        title: formTitle,
        category: formCategory,
        summary: formSummary,
        description: formDescription,
        targetAmount: formTarget,
        bannerImageUrl: bannerUrl,
        startDate: formStartDate,
        endDate: formEndDate,
        isEmergency: formIsEmergency,
      };

      if (editingCampaignId) {
        await api.updateCampaign(editingCampaignId, {
          ...input,
          status: formStatus,
        });
      } else {
        await api.createCampaign(input);
      }
      setIsCreateModalOpen(false);
      setEditingCampaignId(null);
      fetchCampaigns();
    } catch (err: any) {
      setActionError(
        err.message ||
          (editingCampaignId ? "Gagal memperbarui kampanye" : "Gagal membuat kampanye baru")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Handler Post Update
  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId) return;
    setSubmitting(true);
    setActionError(null);
    try {
      let imageUrl: string | undefined = undefined;
      if (updateFile) {
        const uploadRes = await api.uploadFile(updateFile);
        imageUrl = uploadRes.url;
      }
      await api.postCampaignUpdate(
        selectedCampaignId,
        updateTitle,
        updateContent,
        imageUrl
      );
      setIsUpdateModalOpen(false);
      alert("Kabar lapangan berhasil dipublikasikan!");
    } catch (err: any) {
      setActionError(err.message || "Gagal memposting kabar lapangan");
    } finally {
      setSubmitting(false);
    }
  };

  // Handler Post Disbursement Report
  const handlePostReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId) return;
    setSubmitting(true);
    setActionError(null);
    try {
      let receiptUrl =
        "https://images.unsplash.com/photo-1554415707-9e49fe74a661?w=800";
      if (reportFile) {
        const uploadRes = await api.uploadFile(reportFile);
        receiptUrl = uploadRes.url;
      }

      await api.postDisbursementReport(
        selectedCampaignId,
        reportTitle,
        reportAmount,
        reportDate,
        receiptUrl,
        reportNotes || undefined
      );
      setIsReportModalOpen(false);
      alert("Bukti nota transparansi berhasil diunggah!");
    } catch (err: any) {
      setActionError(err.message || "Gagal mengunggah nota transparansi");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCampaign = async (id: string, title: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus program "${title}"?`)) {
      try {
        await api.deleteCampaign(id);
        fetchCampaigns();
      } catch (err: any) {
        alert(err.message || "Gagal menghapus kampanye");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
            Manajemen Program Kampanye
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Kelola program tanggap darurat bencana, unggah kabar relawan, dan nota kuitansi belanja.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-sosmas-amber px-4 py-2.5 text-xs font-bold text-sosmas-purple-deep shadow-cta hover:bg-sosmas-amber-hover transition"
        >
          <PlusCircle className="h-4 w-4" />
          Buat Program Baru
        </button>
      </div>

      {/* Campaigns Table */}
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
                  <th className="py-3 px-4 rounded-l-xl">Program Donasi</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Terkumpul</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center rounded-r-xl">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((camp) => (
                  <tr key={camp.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={camp.banner_image_url}
                          alt={camp.title}
                          className="h-10 w-14 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-bold text-slate-900 line-clamp-1 max-w-xs">
                            {camp.title}
                          </p>
                          <Link
                            href={`/campaigns/${camp.slug}`}
                            target="_blank"
                            className="text-[10px] text-sosmas-purple font-semibold hover:underline flex items-center gap-0.5 mt-0.5"
                          >
                            Lihat Halaman Publik <ExternalLink className="h-2.5 w-2.5" />
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">
                      {getCategoryLabel(camp.category)}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-sosmas-purple-deep whitespace-nowrap">
                      {formatRupiah(camp.collected_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {formatRupiah(camp.target_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          camp.is_emergency
                            ? "bg-red-100 text-red-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {camp.is_emergency ? "DARURAT" : "AKTIF"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* Post Update Action */}
                        <button
                          onClick={() => {
                            setSelectedCampaignId(camp.id);
                            setIsUpdateModalOpen(true);
                          }}
                          title="Posting Kabar Lapangan"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-sosmas-purple"
                        >
                          <Radio className="h-4 w-4" />
                        </button>

                        {/* Post Receipt Action */}
                        <button
                          onClick={() => {
                            setSelectedCampaignId(camp.id);
                            setIsReportModalOpen(true);
                          }}
                          title="Unggah Bukti Nota Transparansi"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
                        >
                          <Receipt className="h-4 w-4" />
                        </button>

                        {/* Edit Campaign Action */}
                        <button
                          onClick={() => openEditModal(camp)}
                          title="Edit Program"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-sosmas-purple"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        {/* Delete Action */}
                        <button
                          onClick={() => handleDeleteCampaign(camp.id, camp.title)}
                          title="Hapus Program"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 1. MODAL TAMBAH KAMPANYE BARU */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">
              {editingCampaignId ? "Edit Program Donasi" : "Buat Program Donasi Baru"}
            </h3>

            {actionError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCampaign} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Judul Kampanye</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tanggap Bencana Banjir Ogan Ilir"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Kategori</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                  >
                    <option value="tanggap_darurat">Tanggap Darurat</option>
                    <option value="bencana">Bencana Alam</option>
                    <option value="humanity_visit">Humanity Visit</option>
                    <option value="sosial">Sosial Kemasyarakatan</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Target Nominal (Rp)</label>
                  <input
                    type="number"
                    required
                    min={1000000}
                    value={formTarget}
                    onChange={(e) => setFormTarget(parseInt(e.target.value, 10))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Ringkasan Singkat (Summary)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Ringkasan 2 kalimat tentang urgensi program..."
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Deskripsi Lengkap / Cerita</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Rincian latar belakang bencana dan rencana penyaluran relawan..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Upload Banner Cover</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setBannerFile(e.target.files[0]);
                    }
                  }}
                  className="mt-1 block w-full text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 hover:file:bg-slate-200"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="emergency"
                  checked={formIsEmergency}
                  onChange={(e) => setFormIsEmergency(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-sosmas-purple"
                />
                <label htmlFor="emergency" className="font-bold text-slate-700">
                  Tandai sebagai Tanggap Darurat Bencana (Muncul di Hero Utama)
                </label>
              </div>

              {editingCampaignId && (
                <div>
                  <label className="font-semibold text-slate-700">Status Program</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as CampaignStatus)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 focus:border-sosmas-purple focus:outline-none"
                  >
                    <option value="active">Aktif</option>
                    <option value="completed">Selesai</option>
                    <option value="archived">Diarsipkan</option>
                  </select>
                </div>
              )}

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-sosmas-amber px-5 py-2 font-bold text-sosmas-purple-deep hover:bg-sosmas-amber-hover transition disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingCampaignId
                    ? "Simpan Perubahan"
                    : "Publikasikan Kampanye"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. MODAL POSTING KABAR LAPANGAN */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => setIsUpdateModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-slate-900">
              Posting Kabar Lapangan Relawan
            </h3>
            <p className="text-xs text-slate-500">
              Update dokumentasi progress relawan di lokasi bencana untuk donatur.
            </p>

            <form onSubmit={handlePostUpdate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Judul Kabar</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dapur Umum Kloter 1 Mulai Beroperasi"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Konten Laporan</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tuliskan perkembangan penyaluran dan kondisi warga..."
                  value={updateContent}
                  onChange={(e) => setUpdateContent(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Foto Kegiatan</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setUpdateFile(e.target.files[0]);
                    }
                  }}
                  className="mt-1 block w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-slate-100"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-sosmas-purple px-5 py-2 font-bold text-white hover:bg-sosmas-purple-dark"
                >
                  {submitting ? "Mengunggah..." : "Posting Kabar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. MODAL INPUT NOTA KUITANSI TRANSPARANSI */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <button
              onClick={() => setIsReportModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-slate-900">
              Input Nota Belanja & Penyaluran Dana
            </h3>
            <p className="text-xs text-slate-500">
              Setiap kuitansi yang diunggah akan langsung tampil di tab Transparansi Publik.
            </p>

            <form onSubmit={handlePostReport} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Deskripsi Belanja</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Belanja Bahan Pokok Beras & Minyak Goreng"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Nominal Belanja (Rp)</label>
                  <input
                    type="number"
                    required
                    value={reportAmount}
                    onChange={(e) => setReportAmount(parseInt(e.target.value, 10))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Tanggal Belanja</label>
                  <input
                    type="date"
                    required
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Foto Bukti Nota/Kuitansi</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setReportFile(e.target.files[0]);
                    }
                  }}
                  className="mt-1 block w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-slate-100"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700"
                >
                  {submitting ? "Menyimpan..." : "Simpan Kuitansi Transparansi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

