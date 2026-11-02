import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export interface DonationNotificationPayload {
  orderId: string;
  donorName: string;
  donorEmail?: string | null;
  donorPhone?: string | null;
  amount: number;
  campaignTitle: string;
  paidAt: Date;
}

export class NotificationService {
  private static transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: false,
    auth: {
      user: process.env.SMTP_USER || "departmentsosmas26@gmail.com",
      pass: process.env.SMTP_PASS || "",
    },
  });

  /**
   * Mengirimkan notifikasi invoice & ucapan terima kasih otomatis via Email
   */
  static async sendDonationSuccessNotification(payload: DonationNotificationPayload) {
    const formattedAmount = `Rp ${payload.amount.toLocaleString("id-ID")}`;
    const certUrl = `${env.FRONTEND_URL}/donations/${payload.orderId}/receipt`;

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Plus Jakarta Sans', Arial, sans-serif; background-color: #f7f5f2; color: #333333; margin: 0; padding: 20px; }
    .card { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .header { background: #3D0066; padding: 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; letter-spacing: 2px; }
    .header p { margin: 4px 0 0 0; color: #FFBD36; font-size: 13px; font-weight: 600; }
    .body { padding: 30px 24px; }
    .highlight-box { background: #FCFAF7; border-left: 4px solid #790000; padding: 16px; border-radius: 6px; margin: 20px 0; font-style: italic; color: #555555; }
    .receipt-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .receipt-table td { padding: 10px 0; border-bottom: 1px solid #eeeeee; font-size: 14px; }
    .receipt-table td.label { color: #888888; width: 40%; }
    .receipt-table td.value { font-weight: 600; text-align: right; color: #222222; }
    .cta-btn { display: inline-block; background: #FFBD36; color: #3D0066; font-weight: 800; text-decoration: none; padding: 12px 24px; border-radius: 8px; margin-top: 24px; text-align: center; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #999999; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>SOSMAS BEM KM UNSRI</h1>
      <p>EMERGENCY FUNDRAISING SYSTEM</p>
    </div>
    <div class="body">
      <h2>Terima Kasih, ${payload.donorName}!</h2>
      <p>Donasi kemanusiaan Anda telah berhasil kami terima dan terverifikasi di sistem.</p>
      
      <div class="highlight-box">
        "Terima kasih sudah berpartisipasi dalam aksi galang dana ini, semoga bisa dimudahkan rezeki dan urusannya, dan semoga berkah serta bisa membantu saudara kita yang terkena musibah."
      </div>

      <table class="receipt-table">
        <tr>
          <td class="label">Nomor Order ID</td>
          <td class="value">${payload.orderId}</td>
        </tr>
        <tr>
          <td class="label">Program Bantuan</td>
          <td class="value">${payload.campaignTitle}</td>
        </tr>
        <tr>
          <td class="label">Jumlah Donasi</td>
          <td class="value" style="color: #790000; font-size: 16px;">${formattedAmount}</td>
        </tr>
        <tr>
          <td class="label">Status</td>
          <td class="value" style="color: #2e7d32;">BERHASIL / LUNAS</td>
        </tr>
      </table>

      <div style="text-align: center;">
        <a href="${certUrl}" class="cta-btn">Lihat &amp; Unduh E-Sertifikat</a>
      </div>
    </div>
    <div class="footer">
      Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya<br>
      Email: departmentsosmas26@gmail.com | IG: @sosmas.sriwijaya
    </div>
  </div>
</body>
</html>
`;

    if (!payload.donorEmail) {
      console.log(`ℹ️ [Notification] Donatur ${payload.orderId} tidak mencantumkan email, notifikasi email dilewati.`);
      return;
    }

    // Jika SMTP Password belum diisi, jalankan Mock/Simulator Mode dengan log rapi
    if (!process.env.SMTP_PASS) {
      console.log(`📧 [Mock Notification Sent] Email terkirim ke: ${payload.donorEmail}`);
      console.log(`   Order: ${payload.orderId} | Nominal: ${formattedAmount}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: '"Sosmas BEM KM Unsri" <departmentsosmas26@gmail.com>',
        to: payload.donorEmail,
        subject: `[Resmi] Bukti Donasi & E-Sertifikat - ${payload.orderId}`,
        html: htmlContent,
      });
      console.log(`✅ [Notification Success] Email berhasil dikirimkan ke: ${payload.donorEmail}`);
    } catch (error) {
      console.error(`⚠️ [Notification Error] Gagal mengirim email ke ${payload.donorEmail}:`, error);
    }
  }
}
