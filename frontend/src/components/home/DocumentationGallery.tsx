"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, Instagram } from "lucide-react";
import { DOKUMENTASI } from "@/data/dokumentasi";
import { SectionHeading } from "@/components/brand/SectionHeading";
import { formatDate } from "@/lib/utils";

export function DocumentationGallery() {
  const items = DOKUMENTASI;
  const [active, setActive] = useState<number | null>(null);

  const close = useCallback(() => setActive(null), []);
  const prev = useCallback(
    () => setActive((i) => (i === null ? i : (i - 1 + items.length) % items.length)),
    [items.length]
  );
  const next = useCallback(
    () => setActive((i) => (i === null ? i : (i + 1) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, close, prev, next]);

  if (items.length === 0) return null;

  const visible = items.slice(0, 5);

  return (
    <section id="dokumentasi" className="scroll-mt-20 bg-sosmas-cream-dark py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            script="Jejak di lapangan"
            title="Dokumentasi Kegiatan"
            description="Potret aksi relawan Sosmas BEM KM Unsri saat menyalurkan amanah para donatur."
          />
          <a
            href="https://instagram.com/sosmas.sriwijaya"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline self-start lg:self-auto"
          >
            <Instagram className="h-4 w-4" />
            Lihat lebih banyak
          </a>
        </div>

        {/* Mosaik: 1 foto besar + 4 foto kecil */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {visible.map((item, i) => (
            <button
              key={item.src + i}
              type="button"
              onClick={() => setActive(i)}
              className={`group relative overflow-hidden rounded-xl border-2 border-sosmas-purple-deep bg-sosmas-purple-deep text-left ${
                i === 0 ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-square"
              }`}
              aria-label={`Buka foto: ${item.caption}`}
            >
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                <p className="text-sm font-bold text-sosmas-cream">{item.caption}</p>
                {item.location && (
                  <p className="text-xs text-sosmas-amber">{item.location}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {active !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={close}
            className="absolute right-4 top-4 rounded-md border-2 border-sosmas-cream/40 p-2 text-sosmas-cream hover:border-sosmas-amber hover:text-sosmas-amber"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
          {items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-3 rounded-md bg-sosmas-amber p-2 text-sosmas-purple-deep"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-3 rounded-md bg-sosmas-amber p-2 text-sosmas-purple-deep"
                aria-label="Foto berikutnya"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <figure className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={items[active].src}
              alt={items[active].caption}
              className="max-h-[78vh] w-auto rounded-lg object-contain"
            />
            <figcaption className="mt-4 text-center">
              <p className="font-bold text-sosmas-cream">{items[active].caption}</p>
              <p className="mt-1 text-xs text-sosmas-amber">
                {[items[active].location, items[active].date && formatDate(items[active].date!)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-2 text-[11px] text-sosmas-cream/40">
                {active + 1} / {items.length}
              </p>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
