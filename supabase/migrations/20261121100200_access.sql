-- Staff roles and the helper functions every RLS policy uses.
-- Roles live in their own table. They are never read from user-editable
-- auth metadata (raw_user_meta_data), which a signed-in user can change.

create table public.staff_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.staff_roles enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- security definer so the lookup is not blocked by RLS on staff_roles itself.
create or replace function public.has_role(roles public.staff_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_roles
    where user_id = (select auth.uid()) and role = any (roles)
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_roles where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.has_role(public.staff_role[]) from public;
revoke execute on function public.is_staff() from public;
grant execute on function public.has_role(public.staff_role[]) to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- A signed-in user may read only their own role row; the owner reads and manages all.
create policy "staff_roles read own" on public.staff_roles
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "staff_roles owner read" on public.staff_roles
  for select to authenticated
  using (public.has_role(array['owner']::public.staff_role[]));

create policy "staff_roles owner write" on public.staff_roles
  for all to authenticated
  using (public.has_role(array['owner']::public.staff_role[]))
  with check (public.has_role(array['owner']::public.staff_role[]));
