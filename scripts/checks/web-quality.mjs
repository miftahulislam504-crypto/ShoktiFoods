// Static accessibility, performance and SEO rules for the source files.
// They find mistakes that are cheap to catch by reading code; they do not
// replace Lighthouse or a screen reader (see docs/phase-7).

const line = (text, index) => text.slice(0, index).split("\n").length;

/** Text of one JSX tag, from "<Name" to the first "/>" or ">" that closes it. */
function tagAt(text, start) {
  const selfClosing = text.indexOf("/>", start);
  return text.slice(start, selfClosing === -1 ? start + 400 : selfClosing + 2);
}

/** Comments become blanks of the same length, so words inside them are not mistaken for code and line numbers stay right. */
const withoutComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/^[ \t]*\/\/.*$/gm, (m) => " ".repeat(m.length));

/** @param {{path: string, text: string}[]} files  source files (src/**) */
export function checkWebQuality(files) {
  const issues = [];
  const add = (file, text, index, message) => issues.push(`${file.path}:${line(text, index)} ${message}`);

  for (const file of files) {
    const { path } = file;
    const text = withoutComments(file.text);
    if (!/\.tsx?$/.test(path)) continue;

    for (const m of text.matchAll(/<img[\s>]/g)) add(file, text, m.index, "use next/image, not a raw <img> (sizes, formats and lazy loading)");

    for (const m of text.matchAll(/<(?:Fade)?Image\b/g)) {
      const tag = tagAt(text, m.index);
      if (!/\balt=/.test(tag)) add(file, text, m.index, "<Image> without alt (use alt=\"\" for decoration)");
      if (!/\bsizes=/.test(tag)) add(file, text, m.index, "<Image> without sizes (the browser would download the largest file)");
      if (/\bpriority\b/.test(tag) && /loading=/.test(tag)) add(file, text, m.index, "<Image> is both priority and lazy");
    }

    for (const m of text.matchAll(/target="_blank"/g)) {
      const tag = text.slice(Math.max(0, m.index - 300), m.index + 300);
      if (!/rel=["{][^>]*(noreferrer|noopener)/.test(tag)) add(file, text, m.index, 'target="_blank" without rel="noreferrer"');
    }

    for (const m of text.matchAll(/tabIndex=\{[1-9]/g)) add(file, text, m.index, "positive tabIndex breaks keyboard order");

    for (const m of text.matchAll(/className=("[^"]*"|\{`[^`]*`\})/g)) {
      if (/\boutline-(none|0)\b/.test(m[1]) && !/focus(-visible)?:/.test(m[1])) add(file, text, m.index, "outline removed without a focus style");
    }

    if (/<script\b/.test(text) && !path.endsWith("components/seo/JsonLd.tsx")) {
      add(file, text, text.search(/<script\b/), "script tags belong in JsonLd.tsx only (no third-party scripts)");
    }

    for (const m of text.matchAll(/<dialog\b/g)) {
      if (!/aria-label(ledby)?=/.test(tagAt(text, m.index).slice(0, 600))) add(file, text, m.index, "<dialog> without aria-label or aria-labelledby");
    }

    if (/<html\b/.test(text) && !/<html[^>]*\blang=/.test(text)) add(file, text, text.search(/<html\b/), "<html> without lang");

    if (/^src\/app\/\[locale\]\/.*\/?page\.tsx$/.test(path) && !/export (async )?function generateMetadata|export const metadata/.test(text)) {
      issues.push(`${path} has no title: add generateMetadata (a page title is the first thing a screen reader announces)`);
    }

    for (const m of text.matchAll(/[\p{Extended_Pictographic}]/gu)) {
      if (!["\u00a9", "\u00ae", "\u2122"].includes(m[0])) add(file, text, m.index, `emoji "${m[0]}": use an SVG icon (owner rule: no emoji)`);
    }
  }
  return issues;
}
