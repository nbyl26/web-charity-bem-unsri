/**
 * Sosmas Emergency Fundraising System - Shared TypeScript Types
 * Digunakan oleh Frontend & Backend untuk menjamin Type-Safety 100%
 */

// ==========================================
// 1. RESPONSE ENVELOPE STANDAR
// ==========================================
export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

// ==========================================
// 2. TIPE DATA KAMPANYE (CAMPAIGNS)
// ==========================================
export type CampaignCategory =
  | "tanggap_darurat"
  | "humanity_visit"
  | "bencana"
  | "sosial";

export type CampaignStatus = "active" | "completed" | "archived";

export interface CampaignListItem {
  id: string;
  title: string;
  slug: string;
  category: CampaignCategory;
  summary: string;
  target_amount: number;
  collected_amount: number;
  percentage: number;
  donor_count: number;
  days_left: number;
  banner_image_url: string;
  is_emergency: boolean;
  status: CampaignStatus;
  created_at: string;
}

export interface CampaignDetail extends CampaignListItem {
  description: string;
  start_date: string;
  end_date: string;
  updates: CampaignUpdateItem[];
  disbursements: DisbursementItem[];
}

export interface CreateCampaignInput {
  title: string;
  category: CampaignCategory;
  summary: string;
  description: string;
  targetAmount: number;
  bannerImageUrl: string;
  startDate: string;
  endDate: string;
  isEmergency?: boolean;
}

export interface UpdateCampaignInput extends Partial<CreateCampaignInput> {
  status?: CampaignStatus;
}

// ==========================================
// 3. TIPE DATA DONASI (DONATIONS)
// ==========================================
export type PaymentMethod =
  | "QRIS"
  | "BCA_VA"
  | "MANDIRI_VA"
  | "BNI_VA"
  | "BRI_VA"
  | "GOPAY"
  | "DANA"
  | "OVO"
  | "MANUAL_BSI"
  | "MANUAL_MANDIRI"
  | "MANUAL_BCA"
  | "MANUAL_BRI";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "WAITING_VERIFICATION"
  | "EXPIRED"
  | "REJECTED";

export interface BankAccountInfo {
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export interface CreateDonationInput {
  campaign_id: string;
  amount: number;
  donor_name: string;
  is_anonymous: boolean;
  donor_email?: string;
  donor_phone?: string;
  prayer_message?: string;
  payment_method: PaymentMethod;
}

export interface CreateDonationResponse {
  order_id: string;
  campaign_id: string;
  campaign_title: string;
  amount: number;
  payment_method: PaymentMethod;
  is_manual_transfer: boolean;
  bank_account_info?: BankAccountInfo;
  payment_status: PaymentStatus;
  payment_url?: string | null;
  qr_string?: string | null;
  expires_at: string;
  instructions: string;
  thank_you_template: string;
}

export interface DonationStatusResponse {
  order_id: string;
  campaign_title: string;
  campaign_slug: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  proof_image_url?: string | null;
  rejection_reason?: string | null;
  paid_at?: string | null;
  created_at: string;
  thank_you_message?: string;
}

export interface CertificateReceiptData {
  order_id: string;
  certificate_number: string;
  donor_name: string;
  is_anonymous: boolean;
  amount: number;
  campaign_title: string;
  campaign_slug: string;
  paid_at: string;
  signer_title: string;
  share_text: string;
}

export interface TrackDonationItem {
  order_id: string;
  campaign_title: string;
  campaign_slug: string;
  donor_name: string;
  is_anonymous: boolean;
  donor_email?: string | null;
  donor_phone?: string | null;
  amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  paid_at?: string | null;
  created_at: string;
  receipt_url?: string | null;
  proof_image_url?: string | null;
  rejection_reason?: string | null;
  thank_you_message?: string;
}

export interface PrayerWallItem {
  id: string;
  donor_name: string;
  is_anonymous: boolean;
  amount: number;
  prayer_message: string;
  campaign_title?: string;
  campaign_slug?: string;
  donated_at: string;
}

// ==========================================
// 4. TRANSPARANSI & LAPORAN (DISBURSEMENTS)
// ==========================================
export interface DisbursementItem {
  id: string;
  title: string;
  amount_spent: number;
  distribution_date: string;
  receipt_image_url: string;
  notes?: string | null;
  created_at: string;
}

export interface CampaignUpdateItem {
  id: string;
  title: string;
  content: string;
  image_url?: string | null;
  published_at: string;
}

export interface TransparencyReportResponse {
  campaign_title: string;
  total_disbursed: number;
  remaining_balance: number;
  items: DisbursementItem[];
}

// ==========================================
// 5. STATISTIK DAMPAK (HOME OVERVIEW)
// ==========================================
export interface OverviewStats {
  total_donations_collected: number;
  total_donors_count: number;
  total_active_campaigns: number;
  total_completed_programs: number;
}

// ==========================================
// 6. AUTENTIKASI ADMIN PANITIA
// ==========================================
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

// ==========================================
// 7. FILE UPLOAD
// ==========================================
export interface UploadResponse {
  file_name: string;
  original_name: string;
  size_bytes: number;
  mime_type: string;
  url: string;
}
