import { prisma } from "../../db/prisma.js";
import { CreateCampaignInput, UpdateCampaignInput, QueryCampaignInput } from "./campaign.schema.js";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function calculateProgress(collected: number, target: number) {
  if (target <= 0) return 0;
  const percentage = (collected / target) * 100;
  return Math.round(percentage * 10) / 10;
}

function calculateDaysLeft(endDate: Date): number {
  const now = new Date();
  const diffTime = endDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

export class CampaignService {
  static async getAll(query: QueryCampaignInput) {
    const { category, status, page, limit } = query;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (status) where.status = status;

    const [total, items] = await Promise.all([
      prisma.campaign.count({ where }),
      prisma.campaign.findMany({
        where,
        orderBy: [
          { isEmergency: "desc" },
          { createdAt: "desc" },
        ],
        skip,
        take: limit,
      }),
    ]);

    const formattedItems = items.map((campaign) => {
      const target = Number(campaign.targetAmount);
      const collected = Number(campaign.collectedAmount);
      return {
        id: campaign.id,
        title: campaign.title,
        slug: campaign.slug,
        category: campaign.category,
        summary: campaign.summary,
        target_amount: target,
        collected_amount: collected,
        percentage: calculateProgress(collected, target),
        donor_count: campaign.donorCount,
        days_left: calculateDaysLeft(campaign.endDate),
        banner_image_url: campaign.bannerImageUrl,
        is_emergency: campaign.isEmergency,
        status: campaign.status,
        created_at: campaign.createdAt,
      };
    });

    return {
      items: formattedItems,
      meta: {
        page,
        limit,
        total_items: total,
        total_pages: Math.ceil(total / limit) || 1,
      },
    };
  }

  static async getBySlug(slug: string) {
    const campaign = await prisma.campaign.findUnique({
      where: { slug },
      include: {
        updates: {
          orderBy: { publishedAt: "desc" },
          take: 5,
        },
        disbursements: {
          orderBy: { distributionDate: "desc" },
          take: 5,
        },
      },
    });

    if (!campaign) {
      throw new Error("Kampanye galang dana tidak ditemukan");
    }

    const target = Number(campaign.targetAmount);
    const collected = Number(campaign.collectedAmount);

    return {
      id: campaign.id,
      title: campaign.title,
      slug: campaign.slug,
      category: campaign.category,
      summary: campaign.summary,
      description: campaign.description,
      target_amount: target,
      collected_amount: collected,
      percentage: calculateProgress(collected, target),
      donor_count: campaign.donorCount,
      days_left: calculateDaysLeft(campaign.endDate),
      start_date: campaign.startDate,
      end_date: campaign.endDate,
      banner_image_url: campaign.bannerImageUrl,
      is_emergency: campaign.isEmergency,
      status: campaign.status,
      created_at: campaign.createdAt,
      updates: campaign.updates.map((u) => ({
        id: u.id,
        title: u.title,
        content: u.content,
        image_url: u.imageUrl,
        published_at: u.publishedAt,
      })),
      disbursements: campaign.disbursements.map((d) => ({
        id: d.id,
        title: d.title,
        amount_spent: Number(d.amountSpent),
        distribution_date: d.distributionDate,
        receipt_image_url: d.receiptImageUrl,
        notes: d.notes,
      })),
    };
  }

  static async create(input: CreateCampaignInput, userId?: string) {
    let baseSlug = slugify(input.title);
    let finalSlug = baseSlug;
    let counter = 1;

    // Check slug uniqueness
    while (await prisma.campaign.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const newCampaign = await prisma.campaign.create({
      data: {
        title: input.title,
        slug: finalSlug,
        category: input.category,
        summary: input.summary,
        description: input.description,
        targetAmount: input.targetAmount,
        bannerImageUrl: input.bannerImageUrl,
        startDate: input.startDate,
        endDate: input.endDate,
        isEmergency: input.isEmergency,
        createdById: userId,
      },
    });

    return newCampaign;
  }

  static async update(id: string, input: UpdateCampaignInput) {
    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Kampanye tidak ditemukan");
    }

    let slug = existing.slug;
    if (input.title && input.title !== existing.title) {
      const baseSlug = slugify(input.title);
      slug = baseSlug;
      let counter = 1;
      while (
        await prisma.campaign.findFirst({
          where: { slug, NOT: { id } },
        })
      ) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    const updated = await prisma.campaign.update({
      where: { id },
      data: {
        ...input,
        slug,
      },
    });

    return updated;
  }

  static async delete(id: string) {
    const existing = await prisma.campaign.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Kampanye tidak ditemukan");
    }

    // Soft archive instead of hard delete to preserve financial audit trail
    const archived = await prisma.campaign.update({
      where: { id },
      data: { status: "archived" },
    });

    return archived;
  }
}
