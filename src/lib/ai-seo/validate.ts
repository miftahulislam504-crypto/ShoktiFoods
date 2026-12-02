// Pure: never trust the AI's answer. Every value is checked before it is saved.
import { SEARCH_KEYWORDS_MAX, type Task } from "./fields";

export interface Checked {
  values: Record<string, string>;
  /** Task key -> why the value was refused. Also sent back to the AI on the second try. */
  errors: Record<string, string>;
}

/** The AI is asked for JSON; tolerate a code fence around it. */
export function parseModelJson(text: string): Record<string, unknown> | null {
  const body = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    const parsed: unknown = JSON.parse(body);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const isBengaliChar = (c: string) => /[\u0980-\u09FF]/.test(c);

/** Share of Bengali among letters and vowel signs. Digits and punctuation are ignored. */
export function bengaliShare(text: string): number {
  const chars = text.match(/[\p{L}\p{M}]/gu) ?? [];
  return chars.length === 0 ? 0 : chars.filter(isBengaliChar).length / chars.length;
}

function clean(raw: string, multiline: boolean): string {
  const text = raw.replace(/\r\n?/g, "\n");
  if (!multiline) return text.replace(/\s+/g, " ").replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim();
  return text.split("\n").map((line) => line.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function keywords(text: string): string | null {
  const items = [...new Set(text.toLowerCase().split(",").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean))];
  if (items.length < 3 || items.some((s) => !/^[a-z0-9][a-z0-9 '.-]*$/.test(s))) return null;
  const out: string[] = [];
  for (const item of items) {
    if ([...out, item].join(", ").length > SEARCH_KEYWORDS_MAX) break;
    out.push(item);
  }
  return out.join(", ");
}

function problem(task: Task, text: string): string | null {
  if (text === "") return "empty";
  if (text.length > task.max) return `too long: ${text.length} characters, the maximum is ${task.max}`;
  if (/[<>]|https?:\/\/|\*\*|\p{Extended_Pictographic}/iu.test(text)) return "contains HTML, a link, Markdown or an emoji";
  if (task.lang === "bn" && bengaliShare(text) < 0.6) return "must be written in Bengali script";
  if (task.lang === "en" && /[\u0980-\u09FF]/.test(text)) return "must be English only, without Bengali letters";
  return null;
}

/** Keeps the values that pass; explains the ones that do not. Keys nobody asked for are dropped. */
export function checkOutput(raw: Record<string, unknown> | null, tasks: Task[]): Checked {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const task of tasks) {
    const given = raw?.[task.key];
    if (typeof given !== "string") {
      errors[task.key] = "missing or not a string";
      continue;
    }
    if (task.key === "search_keywords") {
      const list = keywords(given);
      if (list) values[task.key] = list;
      else errors[task.key] = "need 3 or more comma-separated lowercase Latin words";
      continue;
    }
    const text = clean(given, task.multiline);
    const why = problem(task, text);
    if (why) errors[task.key] = why;
    else values[task.key] = text;
  }
  return { values, errors };
}
