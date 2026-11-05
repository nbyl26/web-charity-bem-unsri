import type {
  ApiResponse,
  CampaignListItem,
  CampaignDetail,
  OverviewStats,
  PrayerWallItem,
  CampaignUpdateItem,
  DisbursementItem,
  TransparencyReportResponse,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      next: { revalidate: 10 }, // ISR cache 10 seconds for dynamic live fundraising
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

  // 2. CAMPAIGNS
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
};
