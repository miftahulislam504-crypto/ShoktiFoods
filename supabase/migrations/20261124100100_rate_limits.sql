-- Phase 7: rate limiting kept in the database, so it works the same on any host
-- (serverless workers share no memory) and needs no extra service.
-- Fixed windows: one counter row per (bucket, window). Only server code calls
-- rate_limit_hit, through the service role.

create table public.rate_limits (
  bucket text not null check (length(bucket) between 1 and 200),
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (bucket, window_start)
);

alter table public.rate_limits enable row level security;

-- Nobody reads or writes this table through the API; the service role bypasses RLS.
create policy "rate_limits no direct access" on public.rate_limits
  for select to authenticated
  using (false);

revoke all on public.rate_limits from anon, authenticated;

-- Counts one attempt. Returns true while the bucket is within p_limit for the
-- current window, false once it is over.
create or replace function public.rate_limit_hit(p_bucket text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz;
  v_hits integer;
begin
  if p_bucket is null or length(p_bucket) not between 1 and 200
     or p_limit < 1 or p_window_seconds not between 1 and 86400 then
    raise exception 'ERR_INVALID_INPUT';
  end if;

  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);

  insert into public.rate_limits as r (bucket, window_start, hits)
  values (p_bucket, v_start, 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;

  -- Housekeeping: about one call in fifty removes windows older than a day.
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
