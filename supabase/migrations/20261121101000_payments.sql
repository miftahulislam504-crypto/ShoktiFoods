-- Payments. Cash on delivery, and bKash / Nagad transaction-ID payments that an
-- Owner or Manager verifies by hand. An online gateway can be added later.

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  method public.payment_method not null,
  status public.payment_status not null default 'unpaid',
  amount_minor bigint not null check (amount_minor >= 0),
  -- Receiving number the customer was shown when paying (copied at order time).
  wallet_number text,
  transaction_id text,
  verified_by uuid references auth.users (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  -- Wallet payments must carry a transaction ID; cash on delivery must not.
  check ((method = 'cod' and transaction_id is null) or (method <> 'cod' and transaction_id is not null))
);

create index payments_order_idx on public.payments (order_id);

-- A transaction ID can be used once per wallet (owner requirement FR-17).
create unique index payments_trx_unique_idx
  on public.payments (method, lower(transaction_id))
  where transaction_id is not null;

alter table public.payments enable row level security;

create policy "payments read own or staff" on public.payments
  for select to authenticated
  using (
    public.is_staff()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))
  );

create policy "payments staff update" on public.payments
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Verification can set only these columns; amounts and IDs are immutable here.
revoke update on public.payments from authenticated;
grant update (status, verified_by, verified_at) on public.payments to authenticated;
