-- Append-only audit trail for sensitive admin actions.

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;

create policy "audit_logs staff read" on public.audit_logs
  for select to authenticated
  using (public.is_staff());

-- Staff may add entries only in their own name. No update or delete policy exists.
create policy "audit_logs staff insert" on public.audit_logs
  for insert to authenticated
  with check (public.is_staff() and actor_id = (select auth.uid()));

create or replace function public.log_staff_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
  info jsonb;
begin
  if tg_op = 'INSERT' then
    target := new.user_id;
    info := jsonb_build_object('new_role', new.role);
  elsif tg_op = 'UPDATE' then
    target := new.user_id;
    info := jsonb_build_object('old_role', old.role, 'new_role', new.role);
  else
    target := old.user_id;
    info := jsonb_build_object('old_role', old.role);
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values ((select auth.uid()), 'staff_role_' || lower(tg_op), 'staff_roles', target::text, info);
  return null;
end;
$$;

create trigger staff_roles_audit
after insert or update or delete on public.staff_roles
for each row execute function public.log_staff_role_change();
