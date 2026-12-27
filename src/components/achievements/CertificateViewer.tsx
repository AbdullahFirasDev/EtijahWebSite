"use client";

import { ChevronLeft, ChevronRight, ScanSearch, X } from "lucide-react";
import { useRef, useState } from "react";
import { MediaImage } from "@/components/travel/MediaImage";
import { achievementsText } from "@/content/achievements";
import type { Locale } from "@/content/site";
import type { MediaRef } from "@/lib/media";
import { lockScroll } from "@/lib/scroll";

/** Certificate thumbnail that opens the full images in a <dialog> (focus and Escape are native). */
export function CertificateViewer({ images, title, locale, className = "", sizes }: { images: MediaRef[]; title: string; locale: Locale; className?: string; sizes: string }) {
  const t = achievementsText[locale];
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const many = images.length > 1;
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);
  const show = () => {
    setIndex(0);
    setOpen(true);
    lockScroll(true);
    ref.current?.showModal();
  };
  const navButton = "grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30";

  return (
    <>
      <button type="button" data-certificate onClick={show} className={`group/cert relative block w-full overflow-hidden bg-brand-50 ${className}`}>
        <MediaImage media={images[0]} alt="" sizes={sizes} className="h-full w-full object-cover object-top transition-transform duration-700 ease-out-expo motion-safe:group-hover/cert:scale-[1.03]" />
        <span className="absolute start-3 bottom-3 inline-flex items-center gap-2 rounded-full bg-brand-950/85 px-3.5 py-1.5 text-sm font-bold text-white">
          <ScanSearch className="size-4" aria-hidden="true" />
          {many ? t.viewMany(images.length) : t.view}
          <span className="sr-only">: {title}</span>
        </span>
      </button>
      <dialog
        ref={ref}
        aria-label={title}
        data-lenis-prevent
        onClose={() => {
          setOpen(false);
          lockScroll(false);
        }}
        onClick={(e) => e.target === ref.current && ref.current.close()}
        onKeyDown={(e) => {
          if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          step((e.key === "ArrowRight") === (locale === "en") ? 1 : -1);
        }}
        className="surface-dark m-auto max-h-none max-w-none bg-transparent p-0 text-white outline-none backdrop:bg-brand-950/90"
      >
        {open ? (
          <div className="flex w-[min(94vw,64rem)] flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <p className="min-w-0 flex-1 font-bold">{title}</p>
              {many ? (
                <span dir="ltr" className="num shrink-0 text-sm text-white/70" aria-live="polite">
                  {index + 1} / {images.length}
                </span>
              ) : null}
              <button type="button" autoFocus onClick={() => ref.current?.close()} aria-label={t.close} className={navButton}>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {/* Sized from the known proportions, so the frame is there before the image arrives. */}
            <div className="mx-auto" style={{ width: `min(100%, calc(74svh * ${images[index].width / images[index].height}))`, aspectRatio: `${images[index].width} / ${images[index].height}` }}>
              <MediaImage key={images[index].id} media={images[index]} alt={many ? `${title} (${index + 1})` : title} sizes="94vw" max={1600} priority className="h-full w-full rounded-lg" />
            </div>
            {many ? (
              <div className="flex justify-center gap-3">
                <button type="button" onClick={() => step(-1)} aria-label={t.previous} className={navButton}>
                  <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label={t.next} className={navButton}>
                  <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
