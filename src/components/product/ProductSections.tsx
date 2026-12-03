import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { ChevronDownIcon } from "@/components/layout/Icons";
import type { ProductDetail } from "@/features/catalog/product";

type Props = Pick<ProductDetail, "description" | "origin" | "ingredients" | "storage" | "attributes">;

const summary = "flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-heading [&::-webkit-details-marker]:hidden";
const text = "mt-1 whitespace-pre-line pb-2 text-[15px] leading-7";

/** Description, ingredients and origin, storage and specification rows in one card of folding sections. A section with no text in this language is not drawn. */
export async function ProductSections({ description, origin, ingredients, storage, attributes }: Props) {
  const t = await getTranslations("product");
  const sections: { key: string; title: string; body: ReactNode }[] = [];

  if (description) sections.push({ key: "d", title: t("description"), body: <p className={text}>{description}</p> });
  if (ingredients || origin) {
    sections.push({
      key: "i",
      title: t("ingredientsOrigin"),
      body: (
        <>
          {ingredients ? <p className={text}><strong className="text-heading">{t("ingredients")}: </strong>{ingredients}</p> : null}
          {origin ? <p className={text}><strong className="text-heading">{t("origin")}: </strong>{origin}</p> : null}
        </>
      ),
    });
  }
  if (storage) sections.push({ key: "s", title: t("storage"), body: <p className={text}>{storage}</p> });
  if (attributes.length > 0) {
    sections.push({
      key: "a",
      title: t("specs"),
      body: (
        <dl className="mt-1 pb-2 text-[15px]">
          {attributes.map((a) => (
            <div key={a.label} className="flex justify-between gap-3 border-b border-line py-2 last:border-0">
              <dt className="text-muted">{a.label}</dt>
              <dd className="text-right text-heading">{a.value}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }
  if (sections.length === 0) return null;

  return (
    <div className="sf-surface mt-5 divide-y divide-line px-5">
      {sections.map((section, index) => (
        <details key={section.key} open={index === 0} className="group py-2">
          <summary className={summary}>
            {section.title}
            <ChevronDownIcon className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
          </summary>
          {section.body}
        </details>
      ))}
    </div>
  );
}
