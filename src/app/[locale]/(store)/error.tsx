"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";

/** Error state for the storefront: a plain message and a retry button. Details go to the server log, not the visitor. */
export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");
  return (
    <div role="alert" className="sf-container max-w-md py-16 text-center lg:py-24">
      <div className="sf-surface px-6 py-12">
        <h1 className="text-2xl font-semibold text-heading">{t("title")}</h1>
        <p className="mt-2">{t("text")}</p>
        <Button type="button" onClick={reset} className="mt-6 w-auto px-7">{t("retry")}</Button>
      </div>
    </div>
  );
}
