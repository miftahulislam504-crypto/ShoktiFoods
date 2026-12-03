"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon } from "@/components/layout/Icons";
import type { Banner } from "@/features/content/banners";
import { Link } from "@/i18n/navigation";

/** The popup waits this long after the page is live, so it never competes with the first paint. */
const OPEN_DELAY_MS = 900;
const SIZES = "(min-width: 640px) 448px, 92vw";

/**
 * Offer popup from the banners table (placement "home_popup"). It opens over the home page once per visit,
 * only after its picture has loaded (so there is never an empty frame), and closes with the X, the dark
 * backdrop or Esc. Built on the native <dialog>, so the focus trap and Esc come with it. A tap on the picture
 * follows the banner link, if the owner set one. Closing remembers the offer for the rest of the visit (per
 * picture, so a new offer shows again); when the browser blocks storage the popup simply shows on each visit.
 */
export function PromoPopup({ banner }: { banner: Banner }) {
  const t = useTranslations("home");
  const { image, linkUrl } = banner;
  const key = `sf-popup:${image.src}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const pageOverflow = useRef<string | null>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(key)) return;
    } catch { /* storage blocked: show the offer */ }
    const timer = window.setTimeout(() => setArmed(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [key]);

  /** Gives the page its scrolling back; also runs when the visitor leaves the page with the popup open. */
  const release = useCallback(() => {
    if (pageOverflow.current === null) return;
    document.body.style.overflow = pageOverflow.current;
    pageOverflow.current = null;
  }, []);
  useEffect(() => release, [release]);

  function open() {
    const element = dialog.current;
    if (!element || element.open) return;
    try {
      window.sessionStorage.setItem(key, "1");
    } catch { /* storage blocked */ }
    pageOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
  }

  if (!armed) return null;

  const close = () => dialog.current?.close();
  // The dialog stays closed until the picture arrives; if it never does, nothing is shown.
  const picture =
    image.width && image.height ? (
      <Image src={image.src} alt={image.alt} width={image.width} height={image.height} loading="eager" sizes={SIZES}
        onLoad={open} className="block h-auto max-h-[82vh] w-full object-contain" />
    ) : (
      <div className="relative aspect-[4/3] w-full bg-soft">
        <Image src={image.src} alt={image.alt} fill loading="eager" sizes={SIZES} onLoad={open} className="object-cover" />
      </div>
    );

  return (
    <dialog ref={dialog} data-popup aria-label={t("popupLabel")} onClose={release}
      onClick={(event) => { if (event.target === dialog.current) close(); }}
      className="m-auto w-[min(92vw,28rem)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-heading/55 backdrop:backdrop-blur-[2px]">
      <div className="relative overflow-hidden rounded-panel bg-white shadow-lift">
        <button type="button" aria-label={t("popupClose")} onClick={close}
          className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-card transition-colors hover:bg-primary-dark">
          <CloseIcon />
        </button>
        {!linkUrl ? picture : linkUrl.startsWith("/") ? (
          <Link href={linkUrl} onClick={close} className="block">{picture}</Link>
        ) : (
          <a href={linkUrl} onClick={close} className="block">{picture}</a>
        )}
      </div>
    </dialog>
  );
}
