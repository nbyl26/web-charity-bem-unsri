import React from "react";

interface SectionHeadingProps {
  /** Teks script di atas judul (Sub Headline) */
  script: string;
  /** Judul utama (HEADLINE) */
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Pola judul section sesuai Brand Kit:
 * Sub Headline (script) -> HEADLINE (display) -> Body
 */
export function SectionHeading({
  script,
  title,
  description,
  align = "left",
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const isDark = tone === "dark";
  return (
    <div
      className={`${align === "center" ? "mx-auto text-center" : ""} max-w-2xl ${className}`}
    >
      <p
        className={`subhead text-2xl sm:text-3xl ${
          isDark ? "text-sosmas-amber" : "text-sosmas-maroon"
        }`}
      >
        {script}
      </p>
      <h2
        className={`headline mt-1 text-4xl sm:text-5xl ${
          isDark ? "text-sosmas-cream" : "text-sosmas-purple"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-sm leading-relaxed sm:text-base ${
            isDark ? "text-sosmas-cream/75" : "text-sosmas-ink/70"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

