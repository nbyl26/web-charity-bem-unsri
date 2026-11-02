import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Memulai seeding database Sosmas...");

  // 1. Bersihkan data lama jika ada (urutan child ke parent)
  await prisma.paymentLog.deleteMany();
  await prisma.disbursement.deleteMany();
  await prisma.campaignUpdate.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.user.deleteMany();

  // 2. Akun Superadmin Panitia Sosmas
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("admin_sosmas_unsri_2026", salt);

  const admin = await prisma.user.create({
    data: {
      name: "Admin Sosmas BEM KM Unsri",
      email: "departmentsosmas26@gmail.com",
      passwordHash,
      role: "superadmin",
    },
  });
  console.log(`✅ Admin terbuat: ${admin.email} (Password: admin_sosmas_unsri_2026)`);

  // 3. Kampanye 1: Tanggap Darurat Muratara (Emergency Alert)
  const startDateMuratara = new Date();
  startDateMuratara.setDate(startDateMuratara.getDate() - 5);
  const endDateMuratara = new Date();
  endDateMuratara.setDate(endDateMuratara.getDate() + 10);

  const campaignMuratara = await prisma.campaign.create({
    data: {
      title: "Tanggap Bencana Banjir Muratara: Uluran Tangan untuk Saudara Kita",
      slug: "tanggap-bencana-banjir-muratara",
      category: "tanggap_darurat",
      summary: "Bantu ribuan warga Muratara yang terisolasi akibat luapan sungai. Kebutuhan mendesak: makanan siap saji, air bersih, dan obat-obatan.",
      description: `Kabupaten Musi Rawas Utara (Muratara) saat ini sedang dilanda bencana banjir besar yang merendam ratusan rumah warga dan fasilitas umum. Luapan air sungai menyebabkan ribuan kepala keluarga terisolasi dan kekurangan pasokan makanan, air bersih, serta perlengkapan medis darurat.\n\nDepartemen Sosial Masyarakat (Sosmas) BEM KM Universitas Sriwijaya bergerak cepat menggalang kepedulian seluruh mahasiswa, civitas akademika, dan masyarakat luas untuk menyalurkan bantuan logistik secara langsung ke titik-titik bencana.\n\nMari satukan kepedulian dan kuatkan saudara-saudara kita di Muratara. Setiap rupiah yang Anda sumbangkan menjadi penopang harapan bagi mereka yang terdampak.`,
      targetAmount: 25000000.00,
      collectedAmount: 18450000.00,
      donorCount: 324,
      bannerImageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80",
      startDate: startDateMuratara,
      endDate: endDateMuratara,
      status: "active",
      isEmergency: true,
      createdById: admin.id,
    },
  });

  // 4. Kampanye 2: Humanity Visit Program NTT
  const startDateNtt = new Date();
  startDateNtt.setDate(startDateNtt.getDate() - 15);
  const endDateNtt = new Date();
  endDateNtt.setDate(endDateNtt.getDate() + 20);

  const campaignNtt = await prisma.campaign.create({
    data: {
      title: "Peduli NTT: Aksi Solidaritas Kemanusiaan Sriwijaya",
      slug: "peduli-ntt-aksi-solidaritas-sriwijaya",
      category: "humanity_visit",
      summary: "Dukungan pendidikan, gizi anak, dan logistik sekolah untuk anak-anak pelosok Nusa Tenggara Timur melalui Humanity Visit Program.",
      description: `Humanity Visit Program merupakan wujud nyata pengabdian Departemen Sosial Masyarakat BEM Unsri dalam merangkul saudara-saudara kita di pelosok timur Indonesia, khususnya Nusa Tenggara Timur (NTT).\n\nProgram ini berfokus pada pemenuhan kebutuhan sarana pendidikan, seragam layak, sepatu, buku bacaan berkualitas, serta pemenuhan gizi tambahan bagi ratusan siswa SD di pedalaman yang berjuang menuntut ilmu dengan keterbatasan fasilitas.\n\nDengan semangat Sriwijaya untuk Negeri, kami mengajak Anda berpartisipasi mewujudkan senyum dan masa depan yang lebih cerah bagi adik-adik di NTT.`,
      targetAmount: 40000000.00,
      collectedAmount: 27800000.00,
      donorCount: 485,
      bannerImageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
      startDate: startDateNtt,
      endDate: endDateNtt,
      status: "active",
      isEmergency: false,
      createdById: admin.id,
    },
  });

  console.log(`✅ Kampanye terbuat: "${campaignMuratara.title}" & "${campaignNtt.title}"`);

  // 5. Contoh Donasi & Doa Publik
  await prisma.donation.createMany({
    data: [
      {
        orderId: "DON-20261101-9X8Y7A",
        campaignId: campaignMuratara.id,
        donorName: "M. Farhan Al-Fatih (Teknik Informatika 23)",
        isAnonymous: false,
        donorEmail: "farhan.ti23@student.unsri.ac.id",
        donorPhone: "081234567891",
        amount: 150000.00,
        prayerMessage: "Semoga banjir segera surut dan seluruh warga diberikan ketabahan serta keselamatan. Aamiin ya Rabbal alamin.",
        paymentMethod: "QRIS",
        paymentStatus: "PAID",
        paymentReferenceId: "MID-SETTLEMENT-001",
        paidAt: new Date(Date.now() - 3600000 * 4),
        expiresAt: new Date(Date.now() + 3600000 * 2),
      },
      {
        orderId: "DON-20261102-1A2B3C",
        campaignId: campaignMuratara.id,
        donorName: "Hamba Allah",
        isAnonymous: true,
        donorEmail: "anonim@gmail.com",
        amount: 250000.00,
        prayerMessage: "Bismillah semoga berkah dan meringankan beban saudara-saudara kita di Muratara.",
        paymentMethod: "QRIS",
        paymentStatus: "PAID",
        paymentReferenceId: "MID-SETTLEMENT-002",
        paidAt: new Date(Date.now() - 3600000 * 2),
        expiresAt: new Date(Date.now() + 3600000 * 2),
      },
      {
        orderId: "DON-20261102-4D5E6F",
        campaignId: campaignNtt.id,
        donorName: "Siti Rahmawati (FKIP Biologi)",
        isAnonymous: false,
        donorEmail: "siti.rahma@gmail.com",
        amount: 100000.00,
        prayerMessage: "Semangat adik-adik di NTT, kelak kalian jadi generasi penerus bangsa yang hebat!",
        paymentMethod: "BCA_VA",
        paymentStatus: "PAID",
        paymentReferenceId: "MID-SETTLEMENT-003",
        paidAt: new Date(Date.now() - 3600000 * 6),
        expiresAt: new Date(Date.now() + 3600000 * 2),
      },
    ],
  });
  console.log("✅ Data donasi dan dinding doa contoh berhasil di-seed.");

  // 6. Contoh Laporan Transparansi Penyaluran Dana
  await prisma.disbursement.create({
    data: {
      campaignId: campaignMuratara.id,
      title: "Penyaluran Bantuan Sembako & Obat-obatan Tahap 1",
      amountSpent: 10500000.00,
      distributionDate: new Date(Date.now() - 86400000 * 2),
      receiptImageUrl: "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1200&q=80",
      notes: "Pembelian 200 dus mie instan, 50 karton air mineral, dan paket obat pertolongan pertama yang diserahkan langsung di Posko Rawas Ilir.",
    },
  });

  // 7. Contoh Kabar Terbaru / Update Lapangan
  await prisma.campaignUpdate.create({
    data: {
      campaignId: campaignMuratara.id,
      title: "Relawan Sosmas Tiba di Titik Terdalam Rawas Ilir",
      content: "Tim relawan mahasiswa Sosmas BEM KM Unsri telah berhasil menembus akses jalan yang sempat terputus dengan perahu karet untuk menyalurkan 200 paket makanan siap santap kepada warga lansia dan anak-anak.",
      imageUrl: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80",
      publishedAt: new Date(Date.now() - 86400000),
    },
  });

  console.log("🎉 Seeding database selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("❌ Error saat seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
