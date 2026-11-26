-- Restore step 2 of docs/phase-8/03-backup.md.
-- supabase/setup/all-in-one.sql also loads starting rows (settings, categories).
-- The backup contains those rows too, so empty every table in the public schema
-- first; otherwise loading the backup stops on "duplicate key".
-- Only run this on a NEW project that holds no real data.
do $$
declare
  t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('truncate table public.%I restart identity cascade', t.tablename);
  end loop;
end $$;
