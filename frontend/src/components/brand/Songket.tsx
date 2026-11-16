import React from "react";

interface SongketStarProps {
  className?: string;
  /** Dipertahankan untuk kompatibilitas pemanggil lama */
  color?: string;
  accent?: string;
  highlight?: string;
  withAccents?: boolean;
  title?: string;
}

/**
 * Ornamen bintang songket resmi Sosmas BEM KM Unsri
 * menggunakan aset PNG transparan dari gambar asli Brand Kit.
 */
export function SongketStar({ className = "", title }: SongketStarProps) {
  return (
    <img
      src="/brand/songket-star.png"
      alt={title ?? ""}
      title={title}
      aria-hidden={title ? undefined : true}
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}

interface SongketBandProps {
  className?: string;
  /** Warna latar pita */
  background?: string;
  color?: string;
  count?: number;
}

/** Pita/pembatas berulang bermotif songket — untuk memisahkan section */
export function SongketBand({
  className = "",
  background = "#790000",
  count = 40,
}: SongketBandProps) {
  return (
    <div
      className={`flex items-center gap-3 overflow-hidden py-2 ${className}`}
      style={{ backgroundColor: background }}
      aria-hidden
    >
      {Array.from({ length: count }).map((_, i) => (
        <SongketStar key={i} className="h-5 w-5 shrink-0" />
      ))}
    </div>
  );
}
