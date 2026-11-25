// Keeps source files small. Generated and data files are exempt.
export const MAX_LINES = 150;

const EXEMPT = [/^src\/types\/database\.ts$/];

/** @param {{path: string, text: string}[]} files */
export function checkFileSizes(files, max = MAX_LINES) {
  const issues = [];
  for (const { path, text } of files) {
    if (EXEMPT.some((rule) => rule.test(path))) continue;
    const lines = text.split("\n").length;
    if (lines > max) issues.push(`${path}: ${lines} lines (limit ${max}). Split it into smaller modules.`);
  }
  return issues;
}
