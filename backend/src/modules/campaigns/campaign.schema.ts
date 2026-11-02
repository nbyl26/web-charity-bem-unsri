import { z } from "zod";

export const campaignCategoryEnum = z.enum([
  "tanggap_darurat",
  "humanity_visit",
  "bencana",
  "sosial",
]);

export const campaignStatusEnum = z.enum(["active", "completed", "archived"]);

export const createCampaignSchema = z.object({
  title: z
    .string({ required_error: "Judul kampanye wajib diisi" })
    .min(5, "Judul minimal 5 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  category: campaignCategoryEnum,
  summary: z
    .string({ required_error: "Ringkasan wajib diisi" })
    .min(10, "Ringkasan minimal 10 karakter"),
  description: z
    .string({ required_error: "Deskripsi lengkap wajib diisi" })
    .min(20, "Deskripsi minimal 20 karakter"),
  targetAmount: z
    .number({ required_error: "Target dana wajib diisi" })
    .min(10000, "Target dana minimal Rp 10.000"),
  bannerImageUrl: z
    .string({ required_error: "Banner image URL wajib diisi" })
    .url("Format URL gambar tidak valid"),
  startDate: z.string().transform((val) => new Date(val)),
  endDate: z.string().transform((val) => new Date(val)),
  isEmergency: z.boolean().default(false),
});

export const updateCampaignSchema = createCampaignSchema.partial().extend({
  status: campaignStatusEnum.optional(),
});

export const queryCampaignSchema = z.object({
  category: campaignCategoryEnum.optional(),
  status: campaignStatusEnum.optional().default("active"),
  page: z.string().optional().default("1").transform((val) => Math.max(1, parseInt(val, 10))),
  limit: z.string().optional().default("6").transform((val) => Math.max(1, Math.min(50, parseInt(val, 10)))),
});

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type QueryCampaignInput = z.infer<typeof queryCampaignSchema>;
