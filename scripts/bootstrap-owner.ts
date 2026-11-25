import { scriptClient } from "./lib/admin-client";

// Makes one existing user the Owner. Run once, after that person has signed up:
//   npm run bootstrap:owner -- <user-id>
// Find the id in the Supabase dashboard: Authentication > Users.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function main() {
  const userId = process.argv[2];
  if (!userId || !UUID.test(userId)) throw new Error("Usage: npm run bootstrap:owner -- <user-id>");

  const db = scriptClient();
  const { data, error: lookupError } = await db.auth.admin.getUserById(userId);
  if (lookupError || !data.user) throw new Error(`User not found: ${lookupError?.message ?? userId}`);

  const { error } = await db.from("staff_roles").upsert({ user_id: userId, role: "owner" }, { onConflict: "user_id" });
  if (error) throw new Error(`Could not set role: ${error.message}`);
  console.log(`Owner role set for ${data.user.email}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
