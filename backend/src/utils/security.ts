import crypto from "crypto";

// Daftar kata terlarang (spam judi online, pinjol ilegal, ujaran kebencian, kata kotor)
const BLOCKED_KEYWORDS = [
  "judi",
  "slot",
  "gacor",
  "maxwin",
  "zeus",
  "pragmatic",
  "poker",
  "togel",
  "sbobet",
  "pinjol",
  "bokep",
  "kontol",
  "memek",
  "bangsat",
  "anjing",
  "babi",
  "lonte",
];

const PROFANITY_REGEX = new RegExp(
  `\\b(${BLOCKED_KEYWORDS.join("|")})\\b`,
  "gi"
);

/**
 * Membersihkan string dari potensi serangan Cross-Site Scripting (XSS)
 */
export function sanitizeString(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>?/gm, "") // Buang semua HTML tags
    .replace(/[<>'";&]/g, (char) => {
      // Encode karakter sensitif
      switch (char) {
        case "<": return "&lt;";
        case ">": return "&gt;";
        case "'": return "&#39;";
        case '"': return "&quot;";
        case ";": return "&#59;";
        case "&": return "&amp;";
        default: return char;
      }
    })
    .trim();
}

/**
 * Menyaring kata-kata tidak pantas atau spam promosi dari pesan doa publik
 */
export function filterAndCleanPrayer(message?: string | null): string | null {
  if (!message) return null;
  const sanitized = sanitizeString(message);
  if (!sanitized) return null;

  // Sensor kata-kata kotor dengan karakter asterisk (*)
  return sanitized.replace(PROFANITY_REGEX, (match) => "*".repeat(match.length));
}

/**
 * Verifikasi signature tahan serangan Timing Attack (Constant Time Comparison)
 */
export function safeCompareStrings(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
