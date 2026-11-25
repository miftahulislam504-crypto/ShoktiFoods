-- Owner decision (Phase 5): the storefront is English by default, Bengali is the
-- toggle. Existing rows keep the language they already have; only the default
-- for new rows changes. The new-order function sets the order language itself.

alter table public.profiles alter column preferred_locale set default 'en';
alter table public.orders alter column locale set default 'en';
