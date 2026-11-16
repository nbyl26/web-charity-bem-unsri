import type {
  ApiResponse,
  CampaignListItem,
  CampaignDetail,
  OverviewStats,
  PrayerWallItem,
  CampaignUpdateItem,
  DisbursementItem,
  TransparencyReportResponse,
  CreateDonationInput,
  CreateDonationResponse,
  DonationStatusResponse,
  CertificateReceiptData,
  TrackDonationItem,
  LoginResponse,
  AdminUser,
  UploadResponse,
  CreateCampaignInput,
  UpdateCampaignInput,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchJson<T>(
  endpoint: string,
  options?: RequestInit,
  customToken?: string
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options?.headers as Record<string, string>),
    };

    const token =
      customToken ||
      (typeof window !== "undefined"
        ? localStorage.getItem("sosmas_admin_token")
        : null);

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new ApiError(
        res.status,
        errBody.message || `Request failed with status ${res.status}`
      );
    }

    const payload: ApiResponse<T> = await res.json();
    return payload.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error(
      error instanceof Error ? error.message : "Gagal menghubungi server backend"
    );
  }
}

export const api = {
  // 1. STATS & PRAYERS
  getStatsOverview: async (): Promise<OverviewStats> => {
    return fetchJson<OverviewStats>("/stats/overview");
  },

  getRecentPrayers: async (limit = 10): Promise<PrayerWallItem[]> => {
    return fetchJson<PrayerWallItem[]>(`/prayers/recent?limit=${limit}`);
  },

  // 2. CAMPAIGNS (PUBLIC)
  getCampaigns: async (params?: {
    category?: string;
    status?: string;
    emergency_only?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ items: CampaignListItem[]; total: number }> => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.status) query.append("status", params.status);
    if (params?.emergency_only) query.append("emergency_only", "true");
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const items = await fetchJson<CampaignListItem[]>(`/campaigns${queryString}`);
    return { items, total: items.length };
  },

  getCampaignBySlug: async (slug: string): Promise<CampaignDetail> => {
    return fetchJson<CampaignDetail>(`/campaigns/${slug}`);
  },

  getCampaignUpdates: async (slug: string): Promise<CampaignUpdateItem[]> => {
    return fetchJson<CampaignUpdateItem[]>(`/campaigns/${slug}/updates`);
  },

  getCampaignReports: async (
    slug: string
  ): Promise<TransparencyReportResponse> => {
    return fetchJson<TransparencyReportResponse>(`/campaigns/${slug}/reports`);
  },

  getCampaignDonations: async (
    slug: string,
    limit = 20
  ): Promise<PrayerWallItem[]> => {
    return fetchJson<PrayerWallItem[]>(`/campaigns/${slug}/donations?limit=${limit}`);
  },

  // 3. DONATION FLOW & CERTIFICATE
  createDonation: async (
    input: CreateDonationInput
  ): Promise<CreateDonationResponse> => {
    return fetchJson<CreateDonationResponse>("/donations", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  getDonationStatus: async (orderId: string): Promise<DonationStatusResponse> => {
    return fetchJson<DonationStatusResponse>(`/donations/${orderId}/status`);
  },

  getDonationReceipt: async (orderId: string): Promise<CertificateReceiptData> => {
    return fetchJson<CertificateReceiptData>(`/donations/${orderId}/receipt`);
  },

  uploadTransferProof: async (
    orderId: string,
    proofImageUrl: string
  ): Promise<{ success: boolean; message: string }> => {
    return fetchJson<{ success: boolean; message: string }>(
      `/donations/${orderId}/proof`,
      {
        method: "POST",
        body: JSON.stringify({ proof_image_url: proofImageUrl }),
      }
    );
  },

  trackDonations: async (query: string): Promise<TrackDonationItem[]> => {
    return fetchJson<TrackDonationItem[]>(
      `/donations/track?query=${encodeURIComponent(query)}`
    );
  },

  // 4. UPLOAD SERVICE
  uploadFile: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("sosmas_admin_token")
        : null;

    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
      headers,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Gagal mengunggah berkas");
    }

    const payload: ApiResponse<UploadResponse> = await res.json();
    return payload.data;
  },

  // 5. ADMIN AUTH
  login: async (email: string, password: string): Promise<LoginResponse> => {
    return fetchJson<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  getMe: async (): Promise<AdminUser> => {
    return fetchJson<AdminUser>("/auth/me");
  },

  // 6. ADMIN OPERATIONS
  getAdminDonations: async (status?: string): Promise<TrackDonationItem[]> => {
    const q = status ? `?status=${status}` : "";
    return fetchJson<TrackDonationItem[]>(`/admin/donations${q}`);
  },

  verifyManualDonation: async (
    orderId: string,
    action: "approve" | "reject",
    rejectionReason?: string
  ): Promise<{ message: string }> => {
    return fetchJson<{ message: string }>(
      `/admin/donations/${orderId}/verify`,
      {
        method: "POST",
        body: JSON.stringify({
          is_approved: action === "approve",
          rejection_reason: rejectionReason,
        }),
      }
    );
  },

  createCampaign: async (data: CreateCampaignInput): Promise<CampaignDetail> => {
    return fetchJson<CampaignDetail>("/admin/campaigns", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateCampaign: async (
    id: string,
    data: UpdateCampaignInput
  ): Promise<CampaignDetail> => {
    return fetchJson<CampaignDetail>(`/admin/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteCampaign: async (id: string): Promise<{ success: boolean }> => {
    return fetchJson<{ success: boolean }>(`/admin/campaigns/${id}`, {
      method: "DELETE",
    });
  },

  postCampaignUpdate: async (
    campaignId: string,
    title: string,
    content: string,
    imageUrl?: string
  ): Promise<CampaignUpdateItem> => {
    return fetchJson<CampaignUpdateItem>(
      `/admin/campaigns/${campaignId}/updates`,
      {
        method: "POST",
        body: JSON.stringify({
          title,
          content,
          image_url: imageUrl,
        }),
      }
    );
  },

  postDisbursementReport: async (
    campaignId: string,
    title: string,
    amountSpent: number,
    distributionDate: string,
    receiptImageUrl: string,
    notes?: string
  ): Promise<DisbursementItem> => {
    return fetchJson<DisbursementItem>(
      `/admin/campaigns/${campaignId}/reports`,
      {
        method: "POST",
        body: JSON.stringify({
          title,
          amount_spent: amountSpent,
          distribution_date: distributionDate,
          receipt_image_url: receiptImageUrl,
          notes,
        }),
      }
    );
  },

  downloadDonationsCsv: async (): Promise<void> => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("sosmas_admin_token")
        : null;

    const res = await fetch(`${API_BASE_URL}/admin/donations/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new ApiError(
        res.status,
        err.message || "Gagal mengunduh berkas CSV LPJ"
      );
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-donasi-sosmas-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
