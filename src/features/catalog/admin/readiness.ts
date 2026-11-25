// What a product still needs before it is published. Blockers stop publishing;
// warnings are shown but do not. Keys are admin.products.check.* messages.
export interface ReadinessInput {
  activeVariants: number;
  images: number;
  text: Record<string, unknown>;
}

const filled = (value: unknown) => typeof value === "string" && value.trim() !== "";

export function publishChecks(input: ReadinessInput): { blockers: string[]; warnings: string[] } {
  const blockers: string[] = [];
  const warnings: string[] = [];
  if (input.activeVariants === 0) blockers.push("noActiveVariant");
  if (input.images === 0) warnings.push("noImage");
  for (const lang of ["bn", "en"] as const) {
    if (!filled(input.text[`summary_${lang}`]) || !filled(input.text[`description_${lang}`])) warnings.push(`missingText_${lang}`);
  }
  return { blockers, warnings };
}
