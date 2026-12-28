-- Categories people make themselves. The ready-made ones live in src/lib/categories.ts.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (name ~ '\S'),
  -- Labels of the extra fields its items have, in order
  details text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create unique index categories_name_key on public.categories (user_id, lower(name));

-- One row is one physical thing. Money is whole centavos; null means unknown, 0 means free.
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  status text not null check (status in ('owned', 'preordered')),
  -- An item in someone's own category is 'other' here, which is where it lands if that category is deleted
  starter_category text not null default 'other',
  own_category_id uuid,
  name text not null check (name ~ '\S'),
  maker text not null default '',
  series text not null default '',
  condition text not null default '',
  notes text not null default '',
  purchase_date date,
  price_centavos bigint check (price_centavos between 0 and 999999999999),
  paid_centavos bigint not null default 0 check (paid_centavos between 0 and 999999999999),
  balance_due_on date,
  expected_release text check (expected_release ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  attributes jsonb not null default '{}' check (jsonb_typeof(attributes) = 'object'),
  created_at timestamptz not null default now(),
  unique (id, user_id),
  check (own_category_id is null or starter_category = 'other'),
  -- Both columns, so an item can't be filed under someone else's category
  foreign key (own_category_id, user_id) references public.categories (id, user_id) on delete set null (own_category_id)
);

create index items_newest on public.items (user_id, created_at desc, id);
create index items_own_category on public.items (own_category_id);

-- What an item was worth, and when. One value a day: a second one corrects the first.
create table public.valuations (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null,
  user_id uuid not null default auth.uid(),
  amount_centavos bigint not null check (amount_centavos between 0 and 999999999999),
  valued_on date not null,
  unique (item_id, valued_on),
  foreign key (item_id, user_id) references public.items (id, user_id) on delete cascade
);

alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.valuations enable row level security;
revoke all on public.categories, public.items, public.valuations from anon, authenticated;
grant select, insert, update, delete on public.categories, public.items, public.valuations to authenticated;

create policy "Users manage their own categories" on public.categories for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own items" on public.items for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own valuations" on public.valuations for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Both run as the caller, so the policies above apply. They return null when nothing changed.

-- Adds to what is paid in one step, so two payments at once both count
create function public.record_payment(item uuid, amount bigint) returns uuid
language sql security invoker set search_path = ''
as $$
  update public.items set paid_centavos = paid_centavos + amount
  where id = item and status = 'preordered' and amount > 0
    and (price_centavos is null or paid_centavos + amount <= price_centavos)
  returning id;
$$;

create function public.mark_arrived(item uuid) returns uuid
language sql security invoker set search_path = ''
as $$
  update public.items set status = 'owned', paid_centavos = greatest(paid_centavos, price_centavos)
  where id = item and status = 'preordered'
  returning id;
$$;

revoke execute on function public.record_payment(uuid, bigint), public.mark_arrived(uuid) from public, anon;
grant execute on function public.record_payment(uuid, bigint), public.mark_arrived(uuid) to authenticated;
