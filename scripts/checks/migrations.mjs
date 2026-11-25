// Static checks for SQL migrations. They do not run SQL; they catch the
// mistakes that matter most for this project.

function stripComments(sql) {
  return sql.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "");
}

/** @param {{name: string, sql: string}[]} files */
export function checkMigrations(files) {
  const issues = [];
  const names = files.map((f) => f.name);
  names.forEach((name, i) => {
    if (!/^\d{14}_[a-z0-9_]+\.sql$/.test(name)) issues.push(`${name}: file name must be <14-digit timestamp>_<name>.sql`);
    if (i > 0 && name <= names[i - 1]) issues.push(`${name}: migrations must be in ascending order`);
  });

  const all = files.map((f) => stripComments(f.sql)).join("\n");

  for (const match of all.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z_][a-z0-9_]*)/gi)) {
    const table = match[1];
    const rls = new RegExp(`alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security`, "i");
    const policy = new RegExp(`create\\s+policy\\s+"[^"]+"\\s+on\\s+public\\.${table}\\b`, "i");
    if (!rls.test(all)) issues.push(`public.${table}: row level security is not enabled`);
    if (!policy.test(all)) issues.push(`public.${table}: no policy defined (every table needs an explicit access rule)`);
  }

  if (/\b(float4|float8|float|real|double\s+precision|money)\b/i.test(all)) {
    issues.push("floating-point or money column type found: store prices as bigint poisha (*_minor)");
  }

  for (const chunk of all.split(/create\s+(?:or\s+replace\s+)?function/i).slice(1)) {
    const header = chunk.slice(0, chunk.search(/\$\$|\bas\b/i) > 0 ? chunk.search(/\$\$|\bas\b/i) : chunk.length);
    if (/security\s+definer/i.test(header) && !/set\s+search_path/i.test(header)) {
      issues.push(`security definer function without "set search_path": ${chunk.trim().split("(")[0]}`);
    }
  }
  return issues;
}
