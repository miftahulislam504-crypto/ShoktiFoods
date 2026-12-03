"use client";

import { FadeImage } from "@/components/ui/FadeImage";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Banner } from "@/features/content/banners";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/lib/format";

const SLIDE_MS = 5000;
const SIZES = "(min-width: 1240px) 720px, (min-width: 1024px) 62vw, 100vw";

/**
 * Home banners. A row of full-width slides that snap into place, so a swipe works without any script;
 * with two or more banners the row also moves on by itself every 5 seconds. It waits while a finger, the mouse
 * or the keyboard is on it, and does not move by itself for people who asked their device for less motion.
 */
export function BannerSlider({ banners }: { banners: Banner[] }) {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  const show = useCallback((next: number) => {
    const el = track.current;
    if (!el) return;
    // Wrapping back to the first banner jumps instead of scrolling past all the others.
    el.scrollTo({ left: next * el.clientWidth, behavior: next === 0 ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Runs again after every change of banner, so each one stays for the full 5 seconds, also after a swipe.
    const timer = window.setTimeout(() => show((index + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [count, paused, index, show]);

  const onScroll = () => {
    const el = track.current;
    if (el && el.clientWidth > 0) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const hold = () => setPaused(true);
  const release = () => setPaused(false);

  return (
    <section aria-roledescription="carousel" aria-label={t("bannerRegion")} className="relative -mx-4 -mb-4 sm:mx-0 sm:mb-0"
      onPointerEnter={(e) => e.pointerType === "mouse" && hold()} onPointerLeave={(e) => e.pointerType === "mouse" && release()}
      onTouchStart={hold} onTouchEnd={release} onTouchCancel={release}
      onFocus={(e) => e.target.matches(":focus-visible") && hold()} onBlur={release}>
      <ul ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain sm:rounded-2xl sm:shadow-lift lg:rounded-3xl">
        {banners.map(({ image, linkUrl }, i) => {
          const picture = (
            <FadeImage src={image.src} alt={image.alt} fill priority={i === 0} sizes={SIZES} className="object-cover" />
          );
          return (
            <li key={`${image.src}-${i}`} role="group" aria-roledescription="slide"
              aria-label={t("bannerOf", { number: formatNumber(i + 1, locale), total: formatNumber(count, locale) })}
              className="relative aspect-[16/9] w-full flex-none snap-center bg-soft">
              {!linkUrl ? picture : linkUrl.startsWith("/") ? (
                <Link href={linkUrl} className="absolute inset-0 block">{picture}</Link>
              ) : (
                <a href={linkUrl} className="absolute inset-0 block">{picture}</a>
              )}
            </li>
          );
        })}
      </ul>
      {count > 1 ? (
        <div className="absolute inset-x-0 bottom-1.5 flex justify-center">
          {banners.map(({ image }, i) => (
            <button key={`${image.src}-${i}`} type="button" onClick={() => show(i)}
              aria-label={t("bannerGo", { number: formatNumber(i + 1, locale) })} aria-current={i === index}
              className="flex h-6 w-6 items-center justify-center">
              <span className={`block h-2 rounded-full ring-1 ring-black/25 transition-all ${i === index ? "w-5 bg-white" : "w-2 bg-white/70"}`} />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
