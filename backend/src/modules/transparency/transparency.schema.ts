import { z } from "zod";

export const createDisbursementSchema = z.object({
  title: z
    .string({ required_error: "Tujuan penyaluran dana wajib diisi" })
    .min(5, "Judul minimal 5 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  amount_spent: z
    .number({ required_error: "Nominal pengeluaran wajib diisi" })
    .positive("Nominal pengeluaran harus lebih besar dari 0"),
  distribution_date: z
    .string({ required_error: "Tanggal penyaluran wajib diisi" })
    .transform((val) => new Date(val)),
  receipt_image_url: z
    .string({ required_error: "URL bukti nota / kuitansi wajib diisi" })
    .url("Format URL gambar tidak valid"),
  notes: z.string().optional(),
});

export const createUpdateSchema = z.object({
  title: z
    .string({ required_error: "Judul kabar terbaru wajib diisi" })
    .min(5, "Judul minimal 5 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  content: z
    .string({ required_error: "Konten kabar terbaru wajib diisi" })
    .min(10, "Konten minimal 10 karakter"),
  image_url: z.string().url("Format URL gambar tidak valid").optional().or(z.literal("")),
});

export type CreateDisbursementInput = z.infer<typeof createDisbursementSchema>;
export type CreateUpdateInput = z.infer<typeof createUpdateSchema>;
