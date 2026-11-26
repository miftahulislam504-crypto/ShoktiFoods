import Image from "next/image";
import { BRAND_LOGO } from "@/lib/brand-logo";

/** The logo from public/brand. Served as is (it is already small), so it needs no image resizing service. */
export function BrandLogo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image src={BRAND_LOGO.src} alt={BRAND_LOGO.alt} width={BRAND_LOGO.width} height={BRAND_LOGO.height}
      priority={priority} unoptimized sizes="160px" className={className} />
  );
}
