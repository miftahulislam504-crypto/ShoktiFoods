-- AI-written SEO text (part 2 of 2). One hour after a product or category is published,
-- a scheduled call (GitHub Actions -> /api/seo/run) fills the blanks through Groq: a missing
-- translation, the SEO title and description in both languages, search keywords, and image
-- descriptions. Text a person wrote is never changed.

-- One job per published product or category: due one hour after publishing.
create table public.ai_seo_jobs (
  id bigint generated always as identity primary key,
  entity text not null check (entity in ('product', 'category')),
  entity_id uuid not null,
  due_at timestamptz not null,
  claimed_at timestamptz,
  done_at timestamptz,
  tries integer not null default 0,
  last_error text,
  unique (entity, entity_id)
);

create index ai_seo_jobs_open_idx on public.ai_seo_jobs (due_at) where done_at is null;

-- Everything the AI wrote, with the exact text, so the admin panel can show
-- "written by AI" until a person edits it, and so there is a trail.
create table public.ai_seo_log (
  id bigint generated always as identity primary key,
  entity text not null check (entity in ('product', 'category', 'media')),
  entity_id uuid not null,
  field text not null,
  value text not null,
  model text not null,
  created_at timestamptz not null default now()
);

create index ai_seo_log_entity_idx on public.ai_seo_log (entity, entity_id, created_at desc);

alter table public.ai_seo_jobs enable row level security;
alter table public.ai_seo_log enable row level security;

-- Staff may look; only the server (service role) writes.
create policy "ai_seo_jobs staff read" on public.ai_seo_jobs
  for select to authenticated
  using (public.is_staff());

create policy "ai_seo_log staff read" on public.ai_seo_log
  for select to authenticated
  using (public.is_staff());

revoke all on public.ai_seo_jobs, public.ai_seo_log from anon;
revoke insert, update, delete on public.ai_seo_jobs, public.ai_seo_log from authenticated;

-- Publishing queues the job; moving back to draft or archive cancels an open one.
-- Publishing again restarts the hour and the retry count.
create or replace function public.queue_ai_seo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entity text := tg_argv[0];
  v_queue boolean := false;
  v_cancel boolean := false;
begin
  if tg_op = 'INSERT' then
    v_queue := new.status = 'published';
  else
    v_queue := new.status = 'published' and old.status is distinct from 'published';
    v_cancel := new.status <> 'published' and old.status = 'published';
  end if;

  if v_queue then
    insert into public.ai_seo_jobs (entity, entity_id, due_at)
    values (v_entity, new.id, now() + interval '1 hour')
    on conflict (entity, entity_id) do update
      set due_at = excluded.due_at, claimed_at = null, done_at = null, tries = 0, last_error = null;
  elsif v_cancel then
    delete from public.ai_seo_jobs
    where entity = v_entity and entity_id = new.id and done_at is null;
  end if;
  return null;
end;
$$;

create trigger products_ai_seo
  after insert or update of status on public.products
  for each row execute function public.queue_ai_seo('product');

create trigger categories_ai_seo
  after insert or update of status on public.categories
  for each row execute function public.queue_ai_seo('category');

-- Takes up to p_limit jobs that are due and not being worked on. A job taken but
-- not finished (a crash, a Groq error) becomes available again after 10 minutes,
-- up to 4 tries. skip locked: two runs at the same time never take the same job.
create or replace function public.claim_ai_seo_jobs(p_limit integer)
returns setof public.ai_seo_jobs
language sql
security definer
set search_path = ''
as $$
  update public.ai_seo_jobs j
     set claimed_at = now(), tries = j.tries + 1
   where j.id in (
     select id from public.ai_seo_jobs
      where done_at is null and due_at <= now() and tries < 4
        and (claimed_at is null or claimed_at < now() - interval '10 minutes')
      order by due_at
      limit greatest(p_limit, 0)
      for update skip locked)
  returning j.*;
$$;

revoke execute on function public.claim_ai_seo_jobs(integer) from public, anon, authenticated;
grant execute on function public.claim_ai_seo_jobs(integer) to service_role;
