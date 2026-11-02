import { prisma } from "../../db/prisma.js";
import { CreateDisbursementInput, CreateUpdateInput } from "./transparency.schema.js";

export class TransparencyService {
  static async getDisbursements(slug: string) {
    const campaign = await prisma.campaign.findUnique({ where: { slug } });
    if (!campaign) {
      throw new Error("Kampanye tidak ditemukan");
    }

    const items = await prisma.disbursement.findMany({
      where: { campaignId: campaign.id },
      orderBy: { distributionDate: "desc" },
    });

    const totalSpent = items.reduce((acc, curr) => acc + Number(curr.amountSpent), 0);

    return {
      campaign_title: campaign.title,
      total_disbursed: totalSpent,
      remaining_balance: Number(campaign.collectedAmount) - totalSpent,
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        amount_spent: Number(item.amountSpent),
        distribution_date: item.distributionDate,
        receipt_image_url: item.receiptImageUrl,
        notes: item.notes,
        created_at: item.createdAt,
      })),
    };
  }

  static async getUpdates(slug: string) {
    const campaign = await prisma.campaign.findUnique({ where: { slug } });
    if (!campaign) {
      throw new Error("Kampanye tidak ditemukan");
    }

    const updates = await prisma.campaignUpdate.findMany({
      where: { campaignId: campaign.id },
      orderBy: { publishedAt: "desc" },
    });

    return updates.map((u) => ({
      id: u.id,
      title: u.title,
      content: u.content,
      image_url: u.imageUrl,
      published_at: u.publishedAt,
    }));
  }

  static async createDisbursement(campaignId: string, input: CreateDisbursementInput) {
    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) {
      throw new Error("Kampanye tidak ditemukan");
    }

    const disbursement = await prisma.disbursement.create({
      data: {
        campaignId,
        title: input.title,
        amountSpent: input.amount_spent,
        distributionDate: input.distribution_date,
        receiptImageUrl: input.receipt_image_url,
        notes: input.notes,
      },
    });

    return disbursement;
  }

  static async createUpdate(campaignId: string, input: CreateUpdateInput) {
    const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) {
      throw new Error("Kampanye tidak ditemukan");
    }

    const update = await prisma.campaignUpdate.create({
      data: {
        campaignId,
        title: input.title,
        content: input.content,
        imageUrl: input.image_url || null,
      },
    });

    return update;
  }
}
