import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

// Shown inside the storefront layout when a page, product or category does not exist or is not published.
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="text-2xl font-semibold text-heading">{t("title")}</h1>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center text-primary underline">{t("back")}</Link>
    </div>
  );
}
