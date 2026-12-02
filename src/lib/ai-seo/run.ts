// One run: take the jobs that are due, fill the blanks, report counts.
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildFacts } from "./facts";
import { findTasks } from "./fields";
import { generate } from "./generate";
import { callGroq, groqConfig, GroqError, type GroqConfig } from "./groq";
import { claimJobs, fillImageAlt, finishJob, loadItem, logValues, releaseJob, saveValues, type Job } from "./store";

type Db = ReturnType<typeof createAdminClient>;

export interface RunSummary {
  claimed: number;
  done: number;
  retry: number;
}

const note = (errors: Record<string, string>) =>
  Object.entries(errors).map(([key, why]) => `${key}: ${why}`).join("; ").slice(0, 500) || null;

/** Returns true when nothing is left to do for this item. */
async function processJob(db: Db, job: Job, config: GroqConfig): Promise<boolean> {
  const item = await loadItem(db, job);
  if (!item) {
    await finishJob(db, job, true, "no longer published");
    return true;
  }
  let errors: Record<string, string> = {};
  const tasks = findTasks(job.entity, item.row);
  if (tasks.length > 0) {
    const facts = buildFacts(job.entity, item.row, item.extras);
    const result = await generate(job.entity, facts, tasks, (messages) => callGroq(config, messages));
    errors = result.errors;
    await logValues(db, job.entity, job.entity_id, result.values, config.model);
    await saveValues(db, job.entity, item.row, result.values);
  }
  await fillImageAlt(db, job.entity, item.row, config.model);
  const complete = Object.keys(errors).length === 0;
  await finishJob(db, job, complete, note(errors));
  return complete;
}

/** null means Groq is not set up (no key): nothing is taken, so no try is used up. */
export async function runAiSeo(
  limit: number,
  env: Record<string, string | undefined>,
  db: Db = createAdminClient(),
): Promise<RunSummary | null> {
  const config = groqConfig(env);
  if (!config) return null;
  const jobs = await claimJobs(db, limit);
  const summary: RunSummary = { claimed: jobs.length, done: 0, retry: 0 };

  for (const job of jobs) {
    try {
      if (await processJob(db, job, config)) summary.done += 1;
      else summary.retry += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      console.error(`AI SEO job ${job.id} (${job.entity}) failed:`, message);
      if (error instanceof GroqError && error.fatal) {
        await releaseJob(db, job, message);
        throw error; // the next job would fail the same way
      }
      await finishJob(db, job, false, message.slice(0, 500)).catch(() => undefined);
      summary.retry += 1;
    }
  }
  return summary;
}
