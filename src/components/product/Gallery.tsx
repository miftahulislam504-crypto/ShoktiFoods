"use client";

import Image from "next/image";
import { FadeImage } from "@/components/ui/FadeImage";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon } from "@/components/layout/Icons";
import type { MediaImage } from "@/lib/media";

/** Product gallery: large image, thumbnails, and a full-screen view (native <dialog>) for zoom. */
export function Gallery({ images, name }: { images: MediaImage[]; name: string }) {
  const t = useTranslations("product");
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  if (images.length === 0) return <div role="img" aria-label={name} className="aspect-square rounded-card bg-soft" />;
  const current = images[index];
  const alt = current.alt || name;

  return (
    <div>
      <button type="button" aria-label={t("zoom")} onClick={() => dialog.current?.showModal()}
        className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-card bg-soft">
        <FadeImage src={current.src} alt={alt} fill priority={index === 0} sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover group-hover:scale-105" />
      </button>

      {images.length > 1 ? (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1" aria-label={t("gallery")}>
          {images.map((image, i) => (
            <li key={image.src} className="shrink-0">
              <button type="button" aria-label={t("thumbnail", { n: i + 1 })} aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`relative block h-16 w-16 overflow-hidden rounded-control bg-soft ${
                  i === index ? "border-2 border-primary" : "border border-line"
                }`}>
                <FadeImage src={image.src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <dialog ref={dialog} aria-label={name}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="m-auto max-h-[94vh] max-w-[94vw] rounded-card bg-white p-2 backdrop:bg-black/60">
        <button type="button" aria-label={t("closeZoom")} onClick={() => dialog.current?.close()}
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-heading">
          <CloseIcon />
        </button>
        <Image src={current.src} alt={alt} width={current.width ?? 1200} height={current.height ?? 1200}
          sizes="94vw" className="max-h-[88vh] w-auto object-contain" />
      </dialog>
    </div>
  );
}
