-- Shared enum types. Money is never stored as float anywhere in this schema:
-- every price column is bigint in poisha (1 taka = 100 poisha), named *_minor.

create type public.staff_role as enum ('owner', 'manager');

create type public.publish_status as enum ('draft', 'published', 'archived');

create type public.order_status as enum (
  'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'
);

create type public.payment_method as enum ('cod', 'bkash', 'nagad');

create type public.payment_status as enum (
  'unpaid', 'pending_verification', 'paid', 'failed', 'refunded'
);
