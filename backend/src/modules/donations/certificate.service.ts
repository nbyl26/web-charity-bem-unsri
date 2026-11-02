export interface CertificateData {
  orderId: string;
  certificateNumber: string;
  donorName: string;
  amount: number;
  campaignTitle: string;
  donatedAt: Date;
}

export class CertificateService {
  /**
   * Menghasilkan dokumen SVG E-Sertifikat resmi berkualitas tinggi (Vector 1200x800px)
   * Menggunakan palet warna resmi: #FFBD36 (Gold), #3D0066 (Purple), #790000 (Maroon)
   */
  static generateSvgCertificate(data: CertificateData): string {
    const formattedAmount = `Rp ${data.amount.toLocaleString("id-ID")},-`;
    const formattedDate = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
    }).format(data.donatedAt);

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFBD36" />
      <stop offset="50%" stop-color="#FFD166" />
      <stop offset="100%" stop-color="#E5A620" />
    </linearGradient>
    <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3D0066" />
      <stop offset="100%" stop-color="#24003E" />
    </linearGradient>
    <linearGradient id="maroonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#790000" />
      <stop offset="100%" stop-color="#550000" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-opacity="0.15" />
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="1200" height="800" fill="#FCFAF7" />

  <!-- Outer Border Frame -->
  <rect x="30" y="30" width="1140" height="740" rx="12" fill="none" stroke="url(#goldGradient)" stroke-width="8" />
  <rect x="44" y="44" width="1112" height="712" rx="8" fill="none" stroke="#3D0066" stroke-width="2" stroke-dasharray="8 6" opacity="0.4" />

  <!-- Corner Songket Ornaments -->
  <!-- Top Left -->
  <path d="M44 44 L110 44 L44 110 Z" fill="url(#goldGradient)" opacity="0.7" />
  <circle cx="65" cy="65" r="5" fill="#790000" />
  <!-- Top Right -->
  <path d="M1156 44 L1090 44 L1156 110 Z" fill="url(#goldGradient)" opacity="0.7" />
  <circle cx="1135" cy="65" r="5" fill="#790000" />
  <!-- Bottom Left -->
  <path d="M44 756 L110 756 L44 690 Z" fill="url(#goldGradient)" opacity="0.7" />
  <circle cx="65" cy="735" r="5" fill="#790000" />
  <!-- Bottom Right -->
  <path d="M1156 756 L1090 756 L1156 690 Z" fill="url(#goldGradient)" opacity="0.7" />
  <circle cx="1135" cy="735" r="5" fill="#790000" />

  <!-- Institution Header -->
  <g text-anchor="middle">
    <!-- Stylized Sosmas Icon -->
    <circle cx="600" cy="115" r="28" fill="url(#goldGradient)" />
    <!-- Gear cog motif -->
    <path d="M592 105 C592 98, 608 98, 608 105 C614 105, 616 115, 608 120 C608 126, 592 126, 592 120 Z" fill="#790000" />
    <path d="M595 110 C595 106, 605 106, 605 110 C608 116, 592 120, 595 110 Z" fill="#FFFFFF" />

    <text x="600" y="165" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#790000" letter-spacing="3">DEPARTEMEN SOSIAL MASYARAKAT</text>
    <text x="600" y="185" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="16" font-weight="800" fill="#3D0066" letter-spacing="4">BEM KM UNIVERSITAS SRIWIJAYA</text>

    <!-- Certificate Title -->
    <text x="600" y="240" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="36" font-weight="900" fill="url(#maroonGradient)" letter-spacing="6">SERTIFIKAT PENGHARGAAN</text>
    <text x="600" y="265" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="600" fill="#888888" letter-spacing="2">NOMOR: ${data.certificateNumber}</text>

    <!-- Subtitle -->
    <text x="600" y="320" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="16" font-style="italic" fill="#555555">Diberikan dengan rasa hormat dan terima kasih sebesar-besarnya kepada:</text>

    <!-- Donor Name -->
    <rect x="250" y="340" width="700" height="65" rx="8" fill="#FFFFFF" filter="url(#shadow)" />
    <text x="600" y="384" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="30" font-weight="800" fill="url(#purpleGradient)">${data.donorName}</text>

    <!-- Donation Purpose -->
    <text x="600" y="445" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="15" fill="#555555">Atas kepedulian dan partisipasi nyata dalam aksi kemanusiaan:</text>
    <text x="600" y="475" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="20" font-weight="700" fill="#790000">${data.campaignTitle}</text>
    <text x="600" y="505" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="16" font-weight="700" fill="#3D0066">Nominal Donasi: ${formattedAmount}</text>

    <!-- Warm Quote / Kak Nabil Message -->
    <text x="600" y="555" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-style="italic" fill="#666666">"Semoga Allah SWT memudahkan rezeki dan urusan Anda, menjadi berkah,"</text>
    <text x="600" y="575" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-style="italic" fill="#666666">"serta meringankan beban saudara-saudara kita yang terkena musibah."</text>

    <!-- Date and Location -->
    <text x="600" y="625" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="500" fill="#777777">Indralaya, ${formattedDate}</text>
  </g>

  <!-- Signatures Section -->
  <!-- Left: Menteri Sosmas -->
  <g transform="translate(250, 650)" text-anchor="center">
    <line x1="0" y1="50" x2="200" y2="50" stroke="#3D0066" stroke-width="1.5" />
    <text x="100" y="68" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#3D0066" text-anchor="middle">Menteri Sosial Masyarakat</text>
    <text x="100" y="85" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="12" fill="#777777" text-anchor="middle">BEM KM Unsri 2026</text>
  </g>

  <!-- Official Sosmas Stamp -->
  <g transform="translate(560, 640)" opacity="0.85">
    <circle cx="40" cy="40" r="38" fill="none" stroke="#790000" stroke-width="2.5" stroke-dasharray="4 2" />
    <circle cx="40" cy="40" r="32" fill="none" stroke="#790000" stroke-width="1" />
    <text x="40" y="36" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="8" font-weight="800" fill="#790000" text-anchor="middle" letter-spacing="1">SOSMAS BEM UNSRI</text>
    <text x="40" y="48" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="7" font-weight="700" fill="#790000" text-anchor="middle">TERVERIFIKASI</text>
  </g>

  <!-- Right: Presiden Mahasiswa -->
  <g transform="translate(750, 650)">
    <line x1="0" y1="50" x2="200" y2="50" stroke="#3D0066" stroke-width="1.5" />
    <text x="100" y="68" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#3D0066" text-anchor="middle">Presiden Mahasiswa</text>
    <text x="100" y="85" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="12" fill="#777777" text-anchor="middle">BEM KM Unsri 2026</text>
  </g>
</svg>`;
  }
}
