import assert from "node:assert/strict";
import { test } from "node:test";
import { checkWebQuality } from "../scripts/checks/web-quality.mjs";

const run = (text: string, path = "src/components/x/X.tsx") => checkWebQuality([{ path, text }]);

test("a clean component passes", () => {
  const ok = `<Image src={a} alt="Honey" fill sizes="50vw" /><a href="/x" target="_blank" rel="noreferrer">x</a><button className="outline-none focus-visible:ring-2">b</button>`;
  assert.deepEqual(run(ok), []);
});

test("raw img, missing alt and missing sizes are flagged", () => {
  assert.equal(run("<img src={a} />").length, 1);
  assert.match(run('<Image src={a} fill sizes="1px" />')[0], /without alt/);
  assert.match(run('<Image src={a} alt="" fill />')[0], /without sizes/);
  assert.match(run('<Image src={a} alt="" sizes="1px" priority loading="lazy" />')[0], /priority and lazy/);
});

test("links that open a new tab need rel, and tab order must stay natural", () => {
  assert.match(run('<a href="/x" target="_blank">x</a>')[0], /rel/);
  assert.match(run("<div tabIndex={2} />")[0], /tabIndex/);
});

test("removing the outline needs a focus style", () => {
  assert.match(run('<input className="outline-none border" />')[0], /focus style/);
  assert.equal(run('<input className="outline-none focus:ring-2" />').length, 0);
});

test("scripts only in JsonLd, dialogs named, html has a language", () => {
  assert.match(run("<script src={x} />")[0], /JsonLd/);
  assert.equal(run("<script type={t} />", "src/components/seo/JsonLd.tsx").length, 0);
  assert.match(run("<dialog ref={d}>x</dialog>")[0], /aria-label/);
  assert.equal(run("<dialog aria-label={t('a')}>x</dialog>").length, 0);
  assert.match(run("<html className=\"a\">", "src/app/layout.tsx")[0], /lang/);
  assert.equal(run("<html lang={locale}>", "src/app/layout.tsx").length, 0);
});

test("a storefront page needs a title, and emoji are refused", () => {
  const page = "src/app/[locale]/(store)/x/page.tsx";
  assert.match(run("export default function P() {}", page)[0], /no title/);
  assert.equal(run("export async function generateMetadata() {}", page).length, 0);
  assert.equal(run("export const metadata = {};", page).length, 0);
  assert.match(run("const a = '\u{1F600}';")[0], /emoji/);
  assert.equal(run("const a = '\u00a9 2026';").length, 0);
});

test("words inside comments are not mistaken for code", () => {
  assert.deepEqual(run("// the <img> and <script> tags are explained here\n/** <dialog> */\nconst a = 1;"), []);
});
