import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import type { ProductDetail } from "@/features/catalog/product";

type Props = Pick<ProductDetail, "description" | "origin" | "ingredients" | "storage" | "attributes">;

const summary = "min-h-6 cursor-pointer text-base font-semibold text-heading";
const text = "mt-2 whitespace-pre-line text-[15px] leading-7";

/** Description, ingredients and origin, storage and specification rows. A section with no text in this language is not drawn. */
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
        <dl className="mt-2 text-[15px]">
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

  return (
    <div>
      {sections.map((section, index) => (
        <details key={section.key} open={index === 0} className="border-b border-line py-3">
          <summary className={summary}>{section.title}</summary>
          {section.body}
        </details>
      ))}
    </div>
  );
}
