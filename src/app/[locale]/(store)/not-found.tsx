import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

// Shown inside the storefront layout when a page, product or category does not exist or is not published.
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="sf-container max-w-md py-16 text-center lg:py-24">
      <div className="sf-surface px-6 py-12">
        <h1 className="text-2xl font-semibold text-heading">{t("title")}</h1>
        <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-control border border-primary bg-primary px-7 font-medium text-white transition hover:bg-primary-dark">{t("back")}</Link>
      </div>
    </div>
  );
}
