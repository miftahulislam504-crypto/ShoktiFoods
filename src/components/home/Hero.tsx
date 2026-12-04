import { getTranslations } from "next-intl/server";
import type { Banner } from "@/features/content/banners";
import { BannerSlider } from "./BannerSlider";

/**
 * Home hero: a soft botanical panel with a small tagline and the 16:9 banner slider the owner manages in the
 * admin panel, stacked at every screen size. The brand name is the page's h1 but is not drawn (sr-only): screen
 * readers and search engines still get the heading, visitors see the banner.
 */
export async function Hero({ banners }: { banners: Banner[] }) {
  const t = await getTranslations("home");
  const hasBanners = banners.length > 0;
  return (
    <section aria-labelledby="hero-title" className="sf-container pt-3 lg:pt-6">
      <div className="sf-hero grid gap-4 overflow-hidden rounded-panel border border-line p-4 sm:p-6 lg:gap-6 lg:p-8">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("heroEyebrow")}
          </p>
          <h1 id="hero-title" className="sr-only">{t("srHeading")}</h1>
        </div>
        {hasBanners ? <BannerSlider banners={banners} /> : null}
      </div>
    </section>
  );
}
