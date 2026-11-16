import type { Metadata } from "next";
import { Anton, Dancing_Script, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

// Brand Kit: HEADLINE (display tebal) / Sub Headline (script) / Body (sans)
const displayFont = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const scriptFont = Dancing_Script({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});
const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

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
  icons: { icon: "/brand/logo-sosmas.jpg" },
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
    <html
      lang="id"
      className={`${displayFont.variable} ${scriptFont.variable} ${bodyFont.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
