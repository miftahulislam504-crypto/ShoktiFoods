-- Customer profile and saved addresses. A profile row is created automatically
-- when a user signs up.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text check (phone is null or phone ~ '^01[3-9][0-9]{8}$'),
  preferred_locale text not null default 'bn' check (preferred_locale in ('bn', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles read own or staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_staff());

create policy "profiles update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 80), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  recipient_name text not null check (btrim(recipient_name) <> ''),
  phone text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  district text not null check (btrim(district) <> ''),
  area text,
  address_line text not null check (btrim(address_line) <> ''),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index addresses_user_idx on public.addresses (user_id);

create trigger addresses_updated_at before update on public.addresses
for each row execute function public.set_updated_at();

alter table public.addresses enable row level security;

create policy "addresses own" on public.addresses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
