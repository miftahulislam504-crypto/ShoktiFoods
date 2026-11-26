# Backups

Status: built 2026-11-26. **Not run yet** (see "Before you rely on it").

## Why this exists

The Supabase free plan keeps no backups of its own (checked on Supabase's backup and pricing pages, 2026-11-25). The Pro plan adds daily backups kept for 7 days, but those backups do not include the files in Storage (product photos, banners). Supabase's own advice for projects without backups is to take your own copies and keep them somewhere else.

So the project makes its own two copies, both encrypted before they leave GitHub's machine:

| Copy | What is in it | When | Kept |
|---|---|---|---|
| Database | Every table in `public` (products, orders, customers, content, settings, audit log) and the sign-in accounts (`auth.users`, `auth.identities`), as data only | Every day, 02:30 Bangladesh time | 30 days |
| Images | Every file in every Storage bucket | Every Sunday, 03:30 Bangladesh time | 21 days |

The structure (tables, rules, buckets) is not in the copy. It is already in this repository (`supabase/setup/all-in-one.sql`), so a restore builds the structure from the repository and then fills it from the copy.

Not covered, keep a private note of these: Supabase Auth settings (site URL, redirect URLs, e-mail sender), the Cloudflare variables, and the GitHub secrets below.

## Set up (once, about 15 minutes)

1. **Make the GitHub repository private** (Settings, General, Danger Zone, Change visibility). Backups are customer data; encrypted or not, they should not sit in a public repository.
2. **Add four secrets** (Settings, Secrets and variables, Actions, New repository secret):

| Secret | Value |
|---|---|
| `BACKUP_PASSPHRASE` | A long random phrase (20 or more characters). **Save it in a password manager now.** Without it no backup can be opened, and nobody can recover it. |
| `BACKUP_DB_URL` | Supabase dashboard, Connect, the **Session pooler** tab: copy the connection string and replace `[YOUR-PASSWORD]` with the database password (Project Settings, Database, reset it if you do not know it). Do not use the Direct connection string: it only works over IPv6 on the free plan and GitHub's machines cannot reach it. If the password has special characters, write them as `%40` for `@`, `%23` for `#`, `%2F` for `/`, `%3A` for `:`. |
| `BACKUP_SUPABASE_URL` | The Project URL (the same address as `NEXT_PUBLIC_SUPABASE_URL`). |
| `BACKUP_SUPABASE_SECRET_KEY` | The same secret key as `SUPABASE_SECRET_KEY` on Cloudflare. It has full access to the project; GitHub stores it encrypted and the workflow only passes it to the image backup step. |

3. **Run each workflow once by hand:** Actions tab, "Backup database", Run workflow. Wait for the green tick, open the run and look at Artifacts at the bottom: a file named `database-...` appears. Do the same for "Backup images".
4. **Check GitHub will tell you when a backup fails:** GitHub, Settings, Notifications, Actions. "Send notifications for failed workflows only" is on by default. A failed backup also shows a red cross in the Actions tab.

## Every month (2 minutes)

- Open the Actions tab and confirm the latest runs are green.
- Download the newest `database-...` artifact to your own computer or Google Drive. It stays encrypted. GitHub deletes artifacts after 30 days, and a copy outside GitHub protects you if the GitHub account itself is ever lost.
- Look at the size. A database copy of only a few kilobytes on a shop with orders means something is wrong.

## Restore (a broken or lost project)

You need: the passphrase, the two downloaded files, a computer with `gpg`, `tar`, `psql` (PostgreSQL client, version 17) and Node 22. On Windows, Gpg4win and the PostgreSQL installer (command line tools only) provide them.

1. **Unpack the database copy** in an empty folder:
   ```
   gpg --output database.tar.gz --decrypt database-DATE.tar.gz.gpg
   tar -xzf database.tar.gz
   ```
   You now have `public-data.sql` and `auth-data.sql`.
2. **Create a new Supabase project.** Do not create any user in it yet. In its SQL editor run `supabase/setup/all-in-one.sql` (structure, rules, buckets).
3. **Load the data** with the new project's Session pooler string as `NEW_DB_URL`:
   ```
   psql "$NEW_DB_URL" --single-transaction --variable ON_ERROR_STOP=1 \
     --command "SET session_replication_role = replica" \
     --file supabase/restore/clear-public-data.sql \
     --file auth-data.sql --file public-data.sql
   ```
   It runs as one transaction: either everything loads or nothing does. `clear-public-data.sql` first empties the starting rows that step 2 loaded, so the copy does not collide with them.
4. **Put the images back:**
   ```
   gpg --output images.tar.gz --decrypt images-DATE.tar.gz.gpg
   mkdir storage && tar -xzf images.tar.gz -C storage
   SUPABASE_URL=https://NEW-PROJECT.supabase.co SUPABASE_SECRET_KEY=... node scripts/backup/storage-restore.mjs storage
   ```
5. **Point the site at the new project:** on Cloudflare change `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`, then deploy again. In the new Supabase project set the Auth site URL and redirect addresses. Update the four GitHub secrets so backups follow the new project.
6. **Check:** sign in as the owner, open the admin orders list, open a product page with its photos, place a test order.

Orders placed after the last copy are missing (at most one day). If the Resend key is set, the owner's e-mail copy of each new order lets you enter them again by hand.

## Restore drill (every three months)

A backup you have never restored is a hope, not a backup. The free plan allows two active projects: create a throwaway one, follow the restore steps above into it, check step 6, then delete it. Write the date in `Progress.md`.

## Limits and costs

- GitHub Free gives a private repository 500 MB of artifact storage and 2,000 Actions minutes a month (checked 2026-11-26). The daily database copy is small and runs in a few minutes; the weekly image copy depends on how many photos you upload. The image workflow warns when its file passes 120 MB. If you reach the limit, shorten `retention-days` in the workflow or move the copies to storage you pay for.
- The Supabase free plan pauses a project after a week with no activity. A shop with regular visitors is not affected, but a quiet week can pause it. The Pro plan removes this and adds Supabase's own daily backups; this workflow remains a useful second copy outside Supabase.
- The copy holds customer names, phone numbers and addresses. It is encrypted with AES-256 before it is uploaded, so GitHub only holds scrambled files. When the privacy policy is reviewed, consider naming the backup storage provider among the services that hold data.

## If a run fails

| Message in the log | Cause and fix |
|---|---|
| `Secret ... is missing` | A secret has not been added, or its name is misspelled. Names are in the table above. |
| `Network is unreachable` | The Direct connection string was used. Use the Session pooler string. |
| `password authentication failed` | Wrong database password, or special characters not written as `%40`, `%23` and so on. |
| `Tenant or user not found` | The pooler string was changed or copied from a different project. Copy it again from Connect. |
| `server version mismatch` | `pg_dump` is older than the database. Set `PG_MAJOR` in `backup-database.yml` to the number the message names. |
| `HTTP 401` or `HTTP 403` in the image step | `BACKUP_SUPABASE_SECRET_KEY` is wrong or was rotated. |

## Before you rely on it

Nothing here could be run in the build environment (no network). Untested: both workflows on GitHub, the PostgreSQL client install on the runner, `pg_dump` through the Session pooler, loading the copy into a new project, and the image scripts against a real Storage service (they are tested against a fake one: listing folders and pages, failed downloads, paths that climb out of the folder, upload and restore). Do the first manual runs (set-up step 3) and one restore drill before the first real order.
