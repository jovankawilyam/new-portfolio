create table if not exists orders (
  id text primary key,
  session_id text not null,
  kind text not null check (kind in ('game', 'photobooth', 'donation')),
  item_slug text,
  item_name text not null,
  original_amount integer not null check (original_amount >= 0),
  amount integer not null check (amount >= 0),
  promo_code text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed', 'refunded')),
  provider text not null default 'midtrans',
  provider_txn_id text,
  payment_type text,
  raw_notification jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_status_created_idx on orders (status, created_at desc);
create index if not exists orders_session_created_idx on orders (session_id, created_at desc);

create table if not exists entitlements (
  order_id text primary key references orders(id) on delete cascade,
  kind text not null,
  item_slug text not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists payment_events (
  id bigserial primary key,
  order_id text not null references orders(id) on delete cascade,
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists payment_events_order_idx on payment_events (order_id, created_at desc);
