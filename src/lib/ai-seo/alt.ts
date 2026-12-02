// Pure: descriptions for product and category photos. Built from the name, no AI
// call needed, so they are free, instant and cannot be wrong about the picture.
import { isBlank, type Lang } from "./fields";

export interface MediaAlt {
  id: string;
  alt_bn: string;
  alt_en: string;
}

/** The first photo is the name itself; later photos get a number so no two are identical. */
export function altText(name: string, index: number): string {
  return index === 0 ? name : `${name} (${index + 1})`;
}

/** Only blank descriptions are filled. Returns media id -> the new text, per language. */
export function altUpdates(
  images: MediaAlt[],
  names: Record<Lang, string | null>,
): { id: string; lang: Lang; text: string }[] {
  return images.flatMap((image, index) =>
    (["bn", "en"] as const).flatMap((lang) => {
      const name = names[lang];
      return name && isBlank(image[`alt_${lang}`]) ? [{ id: image.id, lang, text: altText(name, index) }] : [];
    }),
  );
}
