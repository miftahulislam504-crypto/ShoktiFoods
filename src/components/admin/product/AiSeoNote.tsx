import { Panel } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { describeField, stillAiWritten, type LogRow } from "@/lib/ai-seo/written";
import { createClient } from "@/lib/supabase/server";

/** Lists the fields the AI wrote and nobody has edited since, so the owner can read and fix them. Shows nothing otherwise. */
export async function AiSeoNote({ productId, row }: { productId: string; row: Record<string, unknown> }) {
  const { t } = await adminT("admin.products");
  const { data } = await (await createClient())
    .from("ai_seo_log")
    .select("field, value")
    .eq("entity", "product")
    .eq("entity_id", productId)
    .order("created_at", { ascending: false })
    .limit(80);
  const labels = stillAiWritten((data ?? []) as LogRow[], row).flatMap((field) => {
    const info = describeField(field);
    return info ? [{ field, text: `${t(info.labelKey)}${info.lang ? ` (${info.lang})` : ""}` }] : [];
  });
  if (labels.length === 0) return null;
  return (
    <Panel title={t("aiNoteTitle")}>
      <p className="mb-2 text-sm">{t("aiNoteBody")}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {labels.map((l) => <li key={l.field}>{l.text}</li>)}
      </ul>
    </Panel>
  );
}
