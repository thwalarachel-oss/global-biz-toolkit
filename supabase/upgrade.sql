-- Run in Supabase: SQL Editor > New query > paste > Run. Safe to run more than once.
-- It adds what subscriptions need, and stops anyone giving themselves Pro.

create table if not exists public.user_entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free',
  has_business_in_a_box boolean not null default false
);
alter table public.user_entitlements add column if not exists signed_download_url text;
alter table public.user_entitlements add column if not exists customer_code text;
alter table public.user_entitlements add column if not exists subscription_code text;
alter table public.user_entitlements add column if not exists billing_status text;
alter table public.user_entitlements add column if not exists current_period_end timestamptz;
alter table public.user_entitlements add column if not exists updated_at timestamptz not null default now();
create unique index if not exists user_entitlements_user_id_key on public.user_entitlements (user_id);
create index if not exists user_entitlements_customer_idx on public.user_entitlements (customer_code);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  sku text not null,
  amount_zar numeric not null default 0,
  paystack_reference text unique,
  status text not null default 'paid',
  purchased_at timestamptz not null default now()
);
create unique index if not exists purchases_reference_key on public.purchases (paystack_reference);

-- Other paid products, such as Freight Dispatch. One row per person and product.
create table if not exists public.product_access (
  user_id uuid not null references auth.users (id) on delete cascade,
  product text not null,
  status text not null default 'active',
  current_period_end timestamptz,
  customer_code text,
  subscription_code text,
  updated_at timestamptz not null default now(),
  primary key (user_id, product)
);

-- Has this person paid? Used by the database itself, so a page cannot get around it.
create or replace function public.has_access(p_product text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when p_product = 'pro' then exists (
      select 1 from public.user_entitlements e where e.user_id = auth.uid()
        and lower(e.plan) in ('growing_pro', 'pro', 'business')
        and (e.current_period_end is null or e.current_period_end > now()))
    else exists (
      select 1 from public.product_access a where a.user_id = auth.uid() and a.product = p_product
        and a.current_period_end > now()) end;
$$;
revoke all on function public.has_access(text) from public, anon;
grant execute on function public.has_access(text) to authenticated, service_role;

-- Customers may read their own plan and purchases. Only the server may change them.
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('user_entitlements', 'purchases', 'product_access') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;
alter table public.user_entitlements enable row level security;
alter table public.purchases enable row level security;
alter table public.product_access enable row level security;
create policy "own plan read" on public.user_entitlements for select to authenticated using (auth.uid() = user_id);
create policy "own access read" on public.product_access for select to authenticated using (auth.uid() = user_id);
create policy "own purchases read" on public.purchases for select to authenticated using (auth.uid() = user_id);
revoke all on public.user_entitlements, public.purchases, public.product_access from anon, authenticated;
grant select on public.user_entitlements, public.purchases, public.product_access to authenticated;
grant all on public.user_entitlements, public.purchases, public.product_access to service_role;

-- People can edit their own profile, so make sure they cannot edit the plan written on it.
do $$ begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles' and column_name = 'plan_tier') then
    create or replace function public.protect_plan_tier() returns trigger
    language plpgsql set search_path = '' as $f$
    begin
      if current_user in ('anon', 'authenticated') then
        if tg_op = 'UPDATE' then new.plan_tier := old.plan_tier;
        elsif lower(coalesce(new.plan_tier::text, '')) in ('pro', 'business') then new.plan_tier := 'starter';
        end if;
      end if;
      return new;
    end $f$;
    drop trigger if exists protect_plan_tier on public.profiles;
    create trigger protect_plan_tier before insert or update on public.profiles
      for each row execute function public.protect_plan_tier();
  end if;
end $$;

-- Email sign-ups and the freight waiting list. Not readable from the website.
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text not null,
  topic text not null,
  answers jsonb not null default '{}'::jsonb,
  consent_at timestamptz not null default now(),
  unique (email, topic)
);
alter table public.subscribers enable row level security;
revoke all on public.subscribers from anon, authenticated;

-- Daily totals of promotion views and clicks. No names, emails or addresses are kept.
create table if not exists public.promo_counts (
  day date not null default current_date,
  placement text not null,
  event text not null check (event in ('view', 'click')),
  total integer not null default 0,
  primary key (day, placement, event)
);
alter table public.promo_counts enable row level security;
revoke all on public.promo_counts from anon, authenticated;
grant all on public.subscribers, public.promo_counts to service_role;

create or replace function public.count_promo(p_placement text, p_event text) returns void
language sql security definer set search_path = '' as $$
  insert into public.promo_counts (placement, event, total) values (p_placement, p_event, 1)
  on conflict (day, placement, event) do update set total = public.promo_counts.total + 1;
$$;
revoke all on function public.count_promo(text, text) from public, anon, authenticated;
grant execute on function public.count_promo(text, text) to service_role;

-- Academy lessons. The lesson text is added by a separate private file and opens only for Pro members.
create table if not exists public.academy_lessons (
  course text not null,
  position integer not null,
  title text not null,
  body jsonb not null,
  primary key (course, position)
);
create table if not exists public.academy_work (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course text not null check (char_length(course) <= 60),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 60000),
  updated_at timestamptz not null default now(),
  primary key (user_id, course)
);
alter table public.academy_lessons enable row level security;
alter table public.academy_work enable row level security;
drop policy if exists "pro members read lessons" on public.academy_lessons;
drop policy if exists "own work" on public.academy_work;
create policy "pro members read lessons" on public.academy_lessons for select to authenticated using (public.has_access('pro'));
create policy "own work" on public.academy_work for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.academy_lessons, public.academy_work from anon, authenticated;
grant select on public.academy_lessons to authenticated;
grant select, insert, update, delete on public.academy_work to authenticated;

-- Check the result
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('user_entitlements', 'purchases', 'subscribers', 'promo_counts') order by 1, 2;
