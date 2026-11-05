import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Sosmas Peduli BEM KM Unsri - Tanggap Darurat Bencana & Kemanusiaan",
  description:
    "Platform galang dana tanggap darurat bencana & program sosial kemanusiaan resmi Departemen Sosial Masyarakat BEM KM Universitas Sriwijaya. Transparan, terverifikasi, dan amanah.",
  keywords: [
    "Sosmas Unsri",
    "BEM KM Unsri",
    "Donasi Unsri",
    "Bantuan Banjir Muratara",
    "Tanggap Darurat Bencana",
    "Charity Mahasiswa Unsri",
  ],
  authors: [{ name: "Sosmas BEM KM Unsri" }],
  openGraph: {
    title: "Sosmas Peduli - BEM KM Universitas Sriwijaya",
    description:
      "Salurkan bantuan donasi tanggap darurat bencana dengan amanah dan transparan melalui Sosmas BEM Unsri.",
    siteName: "Sosmas Peduli Unsri",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

