// Images must come from the database (Supabase Storage), never from source code.
// The one exception is the logo, whose file name is written in this file only.
const ALLOWED_FILES = new Set(["src/lib/brand-logo.ts"]);

const PATTERNS = [
  [/data:image\//i, "embedded base64 image"],
  [/\.(png|jpe?g|gif|webp|avif|svg)(?=["'`)\s?#])/i, "image file name in source"],
  [/["'`(]\/images\//, "reference to /images/"],
];

/** @param {string} path @param {string} text */
export function findHardcodedImages(path, text) {
  if (ALLOWED_FILES.has(path)) return [];
  const issues = [];
  text.split("\n").forEach((line, index) => {
    for (const [pattern, label] of PATTERNS) {
      if (pattern.test(line)) issues.push(`${path}:${index + 1}: ${label}`);
    }
  });
  return issues;
}
