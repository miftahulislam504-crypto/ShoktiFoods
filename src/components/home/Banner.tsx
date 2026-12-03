import Image from "next/image";
import type { Banner as BannerData } from "@/features/content/banners";
import { Link } from "@/i18n/navigation";

/**
 * Full-width banner image from the banners table. The hero banner is the first
 * thing on the page, so it is loaded eagerly (priority); a campaign banner is not.
 */
export function Banner({ banner, priority = false }: { banner: BannerData; priority?: boolean }) {
  const { image, linkUrl } = banner;
  const picture =
    image.width && image.height ? (
      <Image src={image.src} alt={image.alt} width={image.width} height={image.height} priority={priority}
        sizes="(min-width: 1200px) 1136px, 100vw" className="block h-auto w-full rounded-3xl shadow-card" />
    ) : (
      <div className="relative aspect-[21/9] overflow-hidden rounded-3xl bg-soft shadow-card">
        <Image src={image.src} alt={image.alt} fill priority={priority} sizes="(min-width: 1200px) 1136px, 100vw" className="object-cover" />
      </div>
    );

  if (!linkUrl) return picture;
  return linkUrl.startsWith("/") ? (
    <Link href={linkUrl} className="block rounded-card">{picture}</Link>
  ) : (
    <a href={linkUrl} className="block rounded-card">{picture}</a>
  );
}
