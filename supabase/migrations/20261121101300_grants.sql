-- Least privilege on top of RLS. Anonymous visitors can only read; signed-in
-- users get write access only where a policy allows it. Profile edits are limited
-- to the columns a customer may change.

revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;

alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon;

revoke update on public.profiles from authenticated;
grant update (full_name, phone, preferred_locale) on public.profiles to authenticated;

-- The anon role must still read the availability view.
grant select on public.variant_availability to anon, authenticated;

-- Order numbers come from a sequence used only by server code.
revoke all on sequence public.order_number_seq from anon, authenticated;

-- Products and variants are archived, never deleted (order history keeps pointing at them).
revoke delete on public.products, public.product_variants from authenticated;
