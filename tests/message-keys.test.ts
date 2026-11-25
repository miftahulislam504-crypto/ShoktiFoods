import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import en from "@/messages/en.json";

// Finds typos: every t("some.key") written as a plain string must exist in the
// message files. A file may declare several namespaces (useTranslations("cart"));
// a key passes if it exists under any of them, or from the root.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const lookup = (path: string): unknown => path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), en);

test("every literal translation key used in src exists in the message files", () => {
  const missing: string[] = [];
  for (const file of files("src")) {
    const text = readFileSync(file, "utf8");
    const spaces = [...text.matchAll(/(?:useTranslations|getTranslations|adminT)\(\s*"([A-Za-z.]+)"\s*\)/g)].map((m) => m[1]);
    spaces.push(...[...text.matchAll(/namespace:\s*"([A-Za-z.]+)"/g)].map((m) => m[1]));
    for (const m of text.matchAll(/\b(?:t|nav)\(\s*"([A-Za-z0-9_.]+)"/g)) {
      const key = m[1];
      const found = [""].concat(spaces).some((ns) => lookup(ns ? `${ns}.${key}` : key) !== undefined);
      if (!found) missing.push(`${file}: ${key}`);
    }
  }
  assert.deepEqual(missing, []);
});
