import { getTranslations } from "next-intl/server";
import type { Banner } from "@/features/content/banners";
import { BannerSlider } from "./BannerSlider";

/**
 * Home hero: a soft botanical panel with the brand name (shown in capitals) as the page heading and, beside it
 * from 1024 px (below it on phones), the 16:9 banner slider the owner manages in the admin panel. Without banners
 * the panel is the heading only.
 */
export async function Hero({ banners }: { banners: Banner[] }) {
  const t = await getTranslations("home");
  const hasBanners = banners.length > 0;
  return (
    <section aria-labelledby="hero-title" className="sf-container pt-3 lg:pt-6">
      <div className={`sf-hero grid gap-6 overflow-hidden rounded-panel border border-line p-4 sm:p-6 lg:gap-10 lg:p-8 ${hasBanners ? "lg:grid-cols-[4fr_8fr] lg:items-center" : "lg:py-16"}`}>
        <div className={hasBanners ? "" : "max-w-2xl"}>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("heroEyebrow")}
          </p>
          <h1 id="hero-title" className="mt-3 text-[34px] font-semibold leading-[44px] tracking-tight uppercase text-heading lg:text-[52px] lg:leading-[62px]">{t("srHeading")}</h1>
        </div>
        {hasBanners ? <BannerSlider banners={banners} /> : null}
      </div>
    </section>
  );
}
