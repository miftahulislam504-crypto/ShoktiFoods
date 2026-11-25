import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export interface PageSeed {
  slug: string;
  title_bn: string;
  title_en: string;
  body_bn: string;
  body_en: string;
}

/** Splits "# Title\n\nbody..." into title and body. */
export function parseMarkdownPage(text: string): { title: string; body: string } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const first = lines.findIndex((line) => line.trim() !== "");
  const heading = lines[first] ?? "";
  if (!heading.startsWith("# ")) throw new Error("Page file must start with a '# Title' line");
  return { title: heading.slice(2).trim(), body: lines.slice(first + 1).join("\n").trim() };
}

/** Reads supabase/seed-content/pages/<slug>/{bn,en}.md for every slug folder. */
export function readPageSeeds(root: string): PageSeed[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const read = (lang: "bn" | "en") => {
        const file = join(root, entry.name, `${lang}.md`);
        if (!existsSync(file)) throw new Error(`Missing ${file}`);
        return parseMarkdownPage(readFileSync(file, "utf8"));
      };
      const bn = read("bn");
      const en = read("en");
      return { slug: entry.name, title_bn: bn.title, title_en: en.title, body_bn: bn.body, body_en: en.body };
    });
}
