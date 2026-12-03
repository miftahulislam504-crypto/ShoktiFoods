import { getTranslations } from "next-intl/server";
import type { Banner } from "@/features/content/banners";
import { Link } from "@/i18n/navigation";
import { BannerSlider } from "./BannerSlider";

const primary = "inline-flex min-h-12 items-center rounded-control border border-primary bg-primary px-7 font-medium text-white shadow-sm transition duration-200 hover:bg-primary-dark hover:shadow-card active:scale-[0.98]";
const secondary = "inline-flex min-h-12 items-center rounded-control border border-primary bg-white/70 px-6 font-medium text-primary transition duration-200 hover:bg-white active:scale-[0.98]";

/**
 * Home hero: a soft botanical panel with the brand name as the page heading, one line about the shop, the two
 * main paths (shop, categories) and, beside it from 1024 px (below it on phones), the banner slider the owner
 * manages in the admin panel. Without banners the panel is text only.
 */
export async function Hero({ banners }: { banners: Banner[] }) {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const hasBanners = banners.length > 0;
  return (
    <section aria-labelledby="hero-title" className="sf-container pt-3 lg:pt-6">
      <div className={`sf-hero grid gap-6 overflow-hidden rounded-panel border border-line p-4 sm:p-6 lg:gap-10 lg:p-8 ${hasBanners ? "lg:grid-cols-[5fr_7fr] lg:items-center" : "lg:py-16"}`}>
        <div className={hasBanners ? "" : "max-w-2xl"}>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("heroEyebrow")}
          </p>
          <h1 id="hero-title" className="mt-3 text-[34px] font-semibold leading-[44px] tracking-tight text-heading lg:text-[52px] lg:leading-[62px]">{t("srHeading")}</h1>
          <p className="mt-3 max-w-md text-[15px] leading-7 text-body lg:text-[17px] lg:leading-8">{t("heroText")}</p>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-7">
            <Link href="/shop" className={primary}>{t("heroCta")}</Link>
            <Link href="/categories" className={secondary}>{nav("categories")}</Link>
          </div>
        </div>
        {hasBanners ? <BannerSlider banners={banners} /> : null}
      </div>
    </section>
  );
}
