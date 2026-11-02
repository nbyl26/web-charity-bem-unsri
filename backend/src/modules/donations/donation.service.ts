import { prisma } from "../../db/prisma.js";
import { CreateDonationInput, UploadProofInput, VerifyManualDonationInput } from "./donation.schema.js";
import { filterAndCleanPrayer, sanitizeString } from "../../utils/security.js";
import { NotificationService } from "../../services/notification.service.js";

const OFFICIAL_THANK_YOU_MESSAGE =
  "Terima kasih sudah berpartisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah.";

// Rekening Resmi Sosmas BEM KM Unsri untuk Transfer Manual
export const OFFICIAL_BANK_ACCOUNTS = {
  MANUAL_BSI: {
    bank_name: "Bank Syariah Indonesia (BSI)",
    account_number: "7182938475",
    account_holder: "Sosmas BEM KM Unsri",
  },
  MANUAL_MANDIRI: {
    bank_name: "Bank Mandiri",
    account_number: "1120019283746",
    account_holder: "BEM KM Universitas Sriwijaya",
  },
  MANUAL_BCA: {
    bank_name: "Bank Central Asia (BCA)",
    account_number: "8920192831",
    account_holder: "Bendahara Sosmas Unsri",
  },
  MANUAL_BRI: {
    bank_name: "Bank Rakyat Indonesia (BRI)",
    account_number: "005901029384501",
    account_holder: "Sosmas Sriwijaya Peduli",
  },
};

function generateOrderId(): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomChars = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `DON-${dateStr}-${randomChars}`;
}

export class DonationService {
  static async createDonation(input: CreateDonationInput) {
    const campaign = await prisma.campaign.findUnique({
      where: { id: input.campaign_id },
    });

    if (!campaign) {
      throw new Error("Kampanye galang dana tidak ditemukan");
    }

    if (campaign.status !== "active") {
      throw new Error("Kampanye ini sedang tidak menerima donasi baru");
    }

    const orderId = generateOrderId();
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 jam batas waktu
    const cleanPrayer = filterAndCleanPrayer(input.prayer_message);
    const cleanName = sanitizeString(input.donor_name);

    const isManual = input.payment_method.startsWith("MANUAL_");
    const manualBankInfo = isManual
      ? OFFICIAL_BANK_ACCOUNTS[input.payment_method as keyof typeof OFFICIAL_BANK_ACCOUNTS]
      : undefined;

    // Mock QRIS payload string / Payment URL untuk simulator
    const qrString = isManual
      ? null
      : `00020101021226540014ID.LINKAJA.WWW0118936009110000000000520458125303360540${input.amount}5802ID5913BEM KM UNSRI6009INDONESIA62070703A016304${orderId.slice(-4)}`;
    const paymentUrl = isManual
      ? null
      : `https://app.sandbox.midtrans.com/snap/v2/vtweb/${orderId}`;

    const donation = await prisma.donation.create({
      data: {
        orderId,
        campaignId: campaign.id,
        donorName: cleanName,
        isAnonymous: input.is_anonymous,
        donorEmail: input.donor_email || null,
        donorPhone: input.donor_phone || null,
        amount: input.amount,
        prayerMessage: cleanPrayer,
        paymentMethod: input.payment_method,
        paymentStatus: "PENDING",
        paymentTokenOrUrl: paymentUrl,
        expiresAt,
      },
    });

    return {
      order_id: donation.orderId,
      campaign_id: campaign.id,
      campaign_title: campaign.title,
      amount: Number(donation.amount),
      payment_method: donation.paymentMethod,
      is_manual_transfer: isManual,
      bank_account_info: manualBankInfo,
      payment_status: donation.paymentStatus,
      payment_url: donation.paymentTokenOrUrl,
      qr_string: qrString,
      expires_at: donation.expiresAt,
      instructions: isManual
        ? `Silakan transfer tepat Rp ${input.amount.toLocaleString("id-ID")} ke rekening ${manualBankInfo?.bank_name} ${manualBankInfo?.account_number} a.n ${manualBankInfo?.account_holder}, lalu unggah bukti transfer.`
        : "Silakan pindai kode QRIS menggunakan m-Banking atau e-Wallet pilihan Anda.",
      thank_you_template: OFFICIAL_THANK_YOU_MESSAGE,
    };
  }

  static async uploadManualProof(orderId: string, input: UploadProofInput) {
    const donation = await prisma.donation.findUnique({ where: { orderId } });
    if (!donation) {
      throw new Error("Transaksi donasi tidak ditemukan");
    }

    if (donation.paymentStatus === "PAID") {
      throw new Error("Donasi ini sudah terkonfirmasi lunas");
    }

    const updated = await prisma.donation.update({
      where: { id: donation.id },
      data: {
        proofImageUrl: input.proof_image_url,
        paymentStatus: "WAITING_VERIFICATION",
      },
    });

    return {
      order_id: updated.orderId,
      payment_status: updated.paymentStatus,
      proof_image_url: updated.proofImageUrl,
      message: "Bukti transfer berhasil diunggah. Panitia Sosmas akan memverifikasi dalam waktu singkat.",
    };
  }

  static async verifyManualDonation(
    orderId: string,
    adminId: string,
    input: VerifyManualDonationInput
  ) {
    const donation = await prisma.donation.findUnique({ where: { orderId } });
    if (!donation) {
      throw new Error("Transaksi donasi tidak ditemukan");
    }

    if (donation.paymentStatus === "PAID") {
      return { success: true, message: "Transaksi sudah lunas sebelumnya" };
    }

    if (!input.is_approved) {
      const rejected = await prisma.donation.update({
        where: { id: donation.id },
        data: {
          paymentStatus: "REJECTED",
          verifiedById: adminId,
          verifiedAt: new Date(),
          rejectionReason: input.rejection_reason || "Bukti transfer tidak valid atau dana belum masuk",
        },
      });
      return {
        success: true,
        order_id: rejected.orderId,
        payment_status: rejected.paymentStatus,
        message: "Donasi berhasil ditolak",
      };
    }

    // Approved -> Atomic Database Transaction
    await prisma.$transaction(async (tx) => {
      await tx.donation.update({
        where: { id: donation.id },
        data: {
          paymentStatus: "PAID",
          paidAt: new Date(),
          verifiedById: adminId,
          verifiedAt: new Date(),
          paymentReferenceId: `MANUAL-VERIFIED-BY-${adminId.slice(0, 8)}`,
        },
      });

      await tx.campaign.update({
        where: { id: donation.campaignId },
        data: {
          collectedAmount: { increment: donation.amount },
          donorCount: { increment: 1 },
        },
      });

      await tx.paymentLog.create({
        data: {
          donationId: donation.id,
          orderId: donation.orderId,
          eventType: "manual_approval",
          rawPayload: { adminId, verifiedAt: new Date().toISOString() },
        },
      });
    });

    // Trigger Notifikasi Email Otomatis
    const campaign = await prisma.campaign.findUnique({ where: { id: donation.campaignId } });
    NotificationService.sendDonationSuccessNotification({
      orderId: donation.orderId,
      donorName: donation.donorName,
      donorEmail: donation.donorEmail,
      donorPhone: donation.donorPhone,
      amount: Number(donation.amount),
      campaignTitle: campaign?.title || "Program Kemanusiaan Sosmas",
      paidAt: new Date(),
    }).catch((err) => console.error("Notification trigger error:", err));

    return {
      success: true,
      order_id: donation.orderId,
      payment_status: "PAID",
      message: "Donasi manual berhasil diverifikasi dan saldo kampanye telah bertambah!",
    };
  }

  static async trackDonation(query: string) {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      throw new Error("Parameter pencarian tidak boleh kosong");
    }

    const donations = await prisma.donation.findMany({
      where: {
        OR: [
          { orderId: cleanQuery },
          { donorPhone: cleanQuery },
          { donorEmail: cleanQuery },
        ],
      },
      include: {
        campaign: {
          select: { title: true, slug: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return donations.map((d) => ({
      order_id: d.orderId,
      campaign_title: d.campaign.title,
      campaign_slug: d.campaign.slug,
      donor_name: d.isAnonymous ? "Hamba Allah" : d.donorName,
      is_anonymous: d.isAnonymous,
      amount: Number(d.amount),
      payment_method: d.paymentMethod,
      payment_status: d.paymentStatus,
      paid_at: d.paidAt,
      created_at: d.createdAt,
      receipt_url: d.paymentStatus === "PAID" ? `/api/v1/donations/${d.orderId}/receipt` : null,
      thank_you_message: d.paymentStatus === "PAID" ? OFFICIAL_THANK_YOU_MESSAGE : undefined,
    }));
  }

  static async getDonationStatus(orderId: string) {
    const donation = await prisma.donation.findUnique({
      where: { orderId },
      include: {
        campaign: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    if (!donation) {
      throw new Error("Data transaksi donasi tidak ditemukan");
    }

    if (donation.paymentStatus === "PENDING" && new Date() > donation.expiresAt) {
      await prisma.donation.update({
        where: { id: donation.id },
        data: { paymentStatus: "EXPIRED" },
      });
      donation.paymentStatus = "EXPIRED";
    }

    return {
      order_id: donation.orderId,
      campaign_title: donation.campaign.title,
      campaign_slug: donation.campaign.slug,
      amount: Number(donation.amount),
      payment_method: donation.paymentMethod,
      payment_status: donation.paymentStatus,
      proof_image_url: donation.proofImageUrl,
      rejection_reason: donation.rejectionReason,
      paid_at: donation.paidAt,
      created_at: donation.createdAt,
      thank_you_message:
        donation.paymentStatus === "PAID" ? OFFICIAL_THANK_YOU_MESSAGE : undefined,
    };
  }

  static async getCampaignDonations(slug: string, page = 1, limit = 10) {
    const campaign = await prisma.campaign.findUnique({ where: { slug } });
    if (!campaign) {
      throw new Error("Kampanye tidak ditemukan");
    }

    const skip = (page - 1) * limit;

    const [total, donations] = await Promise.all([
      prisma.donation.count({
        where: { campaignId: campaign.id, paymentStatus: "PAID" },
      }),
      prisma.donation.findMany({
        where: { campaignId: campaign.id, paymentStatus: "PAID" },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    const formatted = donations.map((d) => ({
      id: d.id,
      donor_name: d.isAnonymous ? "Hamba Allah" : d.donorName,
      is_anonymous: d.isAnonymous,
      amount: Number(d.amount),
      prayer_message: d.prayerMessage,
      donated_at: d.paidAt || d.createdAt,
    }));

    return {
      items: formatted,
      meta: {
        page,
        limit,
        total_items: total,
        total_pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  static async getDonationReceipt(orderId: string) {
    const donation = await prisma.donation.findUnique({
      where: { orderId },
      include: {
        campaign: {
          select: { id: true, title: true, slug: true },
        },
      },
    });

    if (!donation) {
      throw new Error("Transaksi donasi tidak ditemukan");
    }

    if (donation.paymentStatus !== "PAID") {
      throw new Error("Kuitansi & sertifikat hanya tersedia untuk donasi yang telah terkonfirmasi lunas");
    }

    const certYear = new Date(donation.paidAt || donation.createdAt).getFullYear();
    const certNum = `CERT/SOSMAS/${certYear}/${donation.orderId.slice(-6)}`;

    return {
      order_id: donation.orderId,
      certificate_number: certNum,
      donor_name: donation.isAnonymous ? "Hamba Allah" : donation.donorName,
      is_anonymous: donation.isAnonymous,
      amount: Number(donation.amount),
      campaign_title: donation.campaign.title,
      campaign_slug: donation.campaign.slug,
      paid_at: donation.paidAt,
      signer_title: "Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya",
      share_text: `Saya telah berdonasi sebesar Rp ${Number(donation.amount).toLocaleString("id-ID")} untuk program '${donation.campaign.title}' melalui Sosmas BEM KM Unsri. Mari bersama ulurkan kebaikan!`,
    };
  }

  static async getAllForAdmin(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = {};
    if (status) where.paymentStatus = status;

    const [total, items] = await Promise.all([
      prisma.donation.count({ where }),
      prisma.donation.findMany({
        where,
        include: {
          campaign: {
            select: { title: true, slug: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    const formatted = items.map((d) => ({
      id: d.id,
      order_id: d.orderId,
      campaign_title: d.campaign.title,
      donor_name: d.donorName,
      is_anonymous: d.isAnonymous,
      donor_email: d.donorEmail,
      donor_phone: d.donorPhone,
      amount: Number(d.amount),
      payment_method: d.paymentMethod,
      payment_status: d.paymentStatus,
      proof_image_url: d.proofImageUrl,
      rejection_reason: d.rejectionReason,
      paid_at: d.paidAt,
      created_at: d.createdAt,
    }));

    return {
      items: formatted,
      meta: {
        page,
        limit,
        total_items: total,
        total_pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Ekspor data donatur ke format CSV ber-BOM UTF-8 (Kompatibel 100% dengan Microsoft Excel untuk LPJ BEM)
   */
  static async exportDonationsToCsv(campaignId?: string, status = "PAID"): Promise<string> {
    const where: Record<string, unknown> = {};
    if (campaignId) where.campaignId = campaignId;
    if (status && status !== "ALL") where.paymentStatus = status;

    const donations = await prisma.donation.findMany({
      where,
      include: {
        campaign: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "No",
      "No Order ID",
      "Judul Program Kampanye",
      "Nama Donatur",
      "Status Privasi",
      "Email Donatur",
      "No WhatsApp",
      "Nominal Donasi (IDR)",
      "Metode Pembayaran",
      "Status Pembayaran",
      "Waktu Pembayaran",
      "Pesan Doa / Dukungan",
    ];

    const escapeCsv = (val?: string | number | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = donations.map((d, index) => {
      return [
        index + 1,
        escapeCsv(d.orderId),
        escapeCsv(d.campaign.title),
        escapeCsv(d.donorName),
        escapeCsv(d.isAnonymous ? "Anonim (Hamba Allah)" : "Publik"),
        escapeCsv(d.donorEmail || "-"),
        escapeCsv(d.donorPhone || "-"),
        Number(d.amount),
        escapeCsv(d.paymentMethod),
        escapeCsv(d.paymentStatus),
        escapeCsv(d.paidAt ? d.paidAt.toISOString() : "-"),
        escapeCsv(d.prayerMessage || "-"),
      ].join(",");
    });

    // \uFEFF adalah UTF-8 Byte Order Mark (BOM) agar Excel tidak merusak karakter Indonesia
    return "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  }
}
