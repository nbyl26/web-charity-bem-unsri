import React from "react";
import Image from "next/image";

interface LogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Logo resmi Departemen Sosmas (roda gigi krem + hati bersayap maroon).
 * File aslinya berlatar hitam, jadi ditampilkan dalam lencana bulat hitam.
 */
export function LogoMark({ size = 44, className = "" }: LogoMarkProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-black ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/brand/logo-sosmas.jpg"
        alt="Logo Sosmas BEM KM Unsri"
        width={size * 2}
        height={size * 2}
        className="h-full w-full scale-[1.35] object-cover"
        priority
      />
    </span>
  );
}

interface WordmarkProps {
  light?: boolean;
  className?: string;
}

/** Wordmark: "SOSMAS" (headline) + "Peduli" (script) */
export function Wordmark({ light = false, className = "" }: WordmarkProps) {
  return (
    <span className={`flex flex-col leading-none ${className}`}>
      <span className="flex items-baseline gap-1.5">
        <span
          className={`headline text-2xl ${
            light ? "text-sosmas-cream" : "text-sosmas-purple"
          }`}
        >
          Sosmas
        </span>
        <span
          className={`subhead text-2xl ${
            light ? "text-sosmas-amber" : "text-sosmas-maroon"
          }`}
        >
          Peduli
        </span>
      </span>
      <span
        className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
          light ? "text-sosmas-cream/60" : "text-sosmas-ink/50"
        }`}
      >
        BEM KM Universitas Sriwijaya
      </span>
    </span>
  );
}

