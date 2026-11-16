/**
 * GALERI DOKUMENTASI — dikelola bersama Divisi Media Sosmas
 * ---------------------------------------------------------------------------
 * Cara menambah foto:
 *  1. Simpan file foto ke folder:  frontend/public/dokumentasi/
 *     (disarankan .jpg/.webp, lebar ±1600px, ukuran < 500 KB)
 *  2. Tambahkan satu entri di array DOKUMENTASI di bawah, contoh:
 *       {
 *         src: "/dokumentasi/muratara-dapur-umum.jpg",
 *         caption: "Dapur umum relawan di posko Muratara",
 *         location: "Muratara, Sumsel",
 *         date: "2026-11-10",
 *       },
 *  3. Entri paling atas tampil paling besar di beranda.
 *
 * Catatan: foto per-kampanye tetap diunggah lewat Admin → "Posting Kabar
 * Lapangan" dan tampil di tab "Kabar Lapangan" halaman kampanye.
 * Foto di bawah ini masih CONTOH — ganti dengan foto asli dari Divisi Media.
 */

export interface DokumentasiItem {
  src: string;
  caption: string;
  location?: string;
  /** Format YYYY-MM-DD */
  date?: string;
}

export const DOKUMENTASI: DokumentasiItem[] = [
  {
    src: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1600",
    caption: "Relawan menyalurkan paket sembako ke warga terdampak",
    location: "Contoh — ganti dengan foto Divisi Media",
  },
  {
    src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1200",
    caption: "Pengemasan bantuan pangan di sekretariat",
    location: "Indralaya",
  },
  {
    src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200",
    caption: "Humanity Visit bersama adik-adik",
    location: "Ogan Ilir",
  },
  {
    src: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1200",
    caption: "Peninjauan lokasi banjir",
    location: "Sumatera Selatan",
  },
  {
    src: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200",
    caption: "Koordinasi tim relawan sebelum berangkat",
    location: "Palembang",
  },
];

