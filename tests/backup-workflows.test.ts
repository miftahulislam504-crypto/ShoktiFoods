import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string) => readFileSync(file, "utf8");
const workflows = [".github/workflows/backup-database.yml", ".github/workflows/backup-images.yml"];

test("both workflows run on a schedule and by hand, with read-only access", () => {
  for (const file of workflows) {
    const text = read(file);
    assert.match(text, /schedule:\n\s+- cron: "/);
    assert.match(text, /workflow_dispatch:/);
    assert.match(text, /permissions:\n  contents: read/);
  }
});

test("secrets are only passed through env, never written into a command", () => {
  for (const file of workflows) {
    for (const line of read(file).split("\n").filter((l) => l.includes("secrets."))) {
      assert.match(line, /^\s+[A-Z_]+: \$\{\{ secrets\.[A-Z_]+ \}\}$/, `${file}: ${line}`);
    }
  }
});

test("backups are encrypted with AES-256 before they leave the runner, and the plain copy is deleted", () => {
  for (const file of workflows) {
    const text = read(file);
    assert.match(text, /gpg --batch/);
    assert.match(text, /--passphrase-fd 0/);
    assert.match(text, /--cipher-algo AES256/);
    assert.match(text, /rm -rf/);
    assert.equal(/path: .*\.tar\.gz\n/.test(text), false, "only the .gpg file may be uploaded");
    assert.match(text, /retention-days: \d+/);
    assert.match(text, /if-no-files-found: error/);
  }
});

test("the database dump is data only, checked for completeness, and skips the rate-limit counters", () => {
  const text = read(".github/workflows/backup-database.yml");
  assert.equal((text.match(/--data-only/g) ?? []).length, 2);
  assert.match(text, /--exclude-table-data=public\.rate_limits/);
  assert.match(text, /--table=auth\.users --table=auth\.identities/);
  assert.match(text, /PostgreSQL database dump complete/);
  assert.match(text, /set -euo pipefail/);
});

test("the setup guide names every secret the workflows use", () => {
  const guide = read("docs/phase-8/03-backup.md");
  for (const file of workflows) {
    for (const [, name] of read(file).matchAll(/secrets\.([A-Z_]+)/g)) assert.ok(guide.includes(name), `${name} is missing from the guide`);
  }
  assert.match(guide, /Session pooler/);
});

test("the restore guide uses the clearing script, and that script exists and only empties public tables", () => {
  assert.match(read("docs/phase-8/03-backup.md"), /supabase\/restore\/clear-public-data\.sql/);
  const sql = read("supabase/restore/clear-public-data.sql").replace(/--.*$/gm, "");
  assert.match(sql, /schemaname = 'public'/);
  assert.match(sql, /truncate table public\.%I restart identity cascade/);
  assert.equal(/auth\.|storage\./.test(sql), false);
});
