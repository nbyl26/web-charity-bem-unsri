import { z } from "zod";

export const paymentMethodEnum = z.enum([
  "QRIS",
  "BCA_VA",
  "MANDIRI_VA",
  "BNI_VA",
  "BRI_VA",
  "GOPAY",
  "DANA",
  "OVO",
  // Opsi Transfer Manual Rekening Sosmas BEM Unsri (Dual-Mode Fallback)
  "MANUAL_BSI",
  "MANUAL_MANDIRI",
  "MANUAL_BCA",
  "MANUAL_BRI",
]);

export const createDonationSchema = z.object({
  campaign_id: z.string({ required_error: "ID kampanye wajib diisi" }).uuid("Format ID kampanye tidak valid"),
  amount: z
    .number({ required_error: "Nominal donasi wajib diisi" })
    .min(10000, "Nominal donasi minimal Rp 10.000"),
  donor_name: z
    .string({ required_error: "Nama donatur wajib diisi" })
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  is_anonymous: z.boolean().default(false),
  donor_email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  donor_phone: z
    .string()
    .min(8, "Nomor telepon minimal 8 digit")
    .max(20, "Nomor telepon maksimal 20 digit")
    .optional()
    .or(z.literal("")),
  prayer_message: z
    .string()
    .max(500, "Pesan doa maksimal 500 karakter")
    .optional()
    .or(z.literal("")),
  payment_method: paymentMethodEnum.default("QRIS"),
});

export const uploadProofSchema = z.object({
  proof_image_url: z
    .string({ required_error: "URL bukti transfer wajib disertakan" })
    .url("Format URL gambar tidak valid"),
});

export const verifyManualDonationSchema = z.object({
  is_approved: z.boolean({ required_error: "Status persetujuan wajib diisi (true/false)" }),
  rejection_reason: z.string().optional(),
});

export type CreateDonationInput = z.infer<typeof createDonationSchema>;
export type UploadProofInput = z.infer<typeof uploadProofSchema>;
export type VerifyManualDonationInput = z.infer<typeof verifyManualDonationSchema>;
