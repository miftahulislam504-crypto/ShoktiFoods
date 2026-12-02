// Pure core of the job: ask, check, ask once more for what failed. The model call
// is passed in, so tests use a fake and the real one lives in groq.ts.
import type { Entity, Task } from "./fields";
import { buildMessages, type ChatMessage } from "./prompt";
import { checkOutput, parseModelJson, type Checked } from "./validate";

export type CallModel = (messages: ChatMessage[]) => Promise<string>;

/** Up to two rounds. Valid values are kept from round one; only failures are asked again, with the reason. */
export async function generate(
  entity: Entity,
  facts: Record<string, unknown>,
  tasks: Task[],
  callModel: CallModel,
): Promise<Checked> {
  const first = checkOutput(parseModelJson(await callModel(buildMessages(entity, facts, tasks))), tasks);
  const failed = tasks.filter((t) => first.errors[t.key]);
  if (failed.length === 0) return first;

  const second = checkOutput(parseModelJson(await callModel(buildMessages(entity, facts, failed, first.errors))), failed);
  return { values: { ...first.values, ...second.values }, errors: second.errors };
}
