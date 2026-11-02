import { prisma } from "../../db/prisma.js";

export class StatsService {
  static async getOverview() {
    const [totalDonationsResult, activeCount, completedCount, totalDonorsResult] =
      await Promise.all([
        prisma.donation.aggregate({
          where: { paymentStatus: "PAID" },
          _sum: { amount: true },
        }),
        prisma.campaign.count({ where: { status: "active" } }),
        prisma.campaign.count({ where: { status: "completed" } }),
        prisma.donation.count({ where: { paymentStatus: "PAID" } }),
      ]);

    return {
      total_donations_collected: Number(totalDonationsResult._sum.amount || 0),
      total_donors_count: totalDonorsResult,
      total_active_campaigns: activeCount,
      total_completed_programs: completedCount,
    };
  }

  static async getRecentPrayers(limit = 6) {
    const prayers = await prisma.donation.findMany({
      where: {
        paymentStatus: "PAID",
        prayerMessage: { not: null },
      },
      include: {
        campaign: {
          select: { title: true, slug: true },
        },
      },
      orderBy: { paidAt: "desc" },
      take: limit,
    });

    return prayers.map((p) => ({
      id: p.id,
      donor_name: p.isAnonymous ? "Hamba Allah" : p.donorName,
      is_anonymous: p.isAnonymous,
      amount: Number(p.amount),
      prayer_message: p.prayerMessage,
      campaign_title: p.campaign.title,
      campaign_slug: p.campaign.slug,
      donated_at: p.paidAt || p.createdAt,
    }));
  }
}
