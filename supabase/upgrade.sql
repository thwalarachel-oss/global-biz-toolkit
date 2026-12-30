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

-- Customers may read their own plan and purchases. Only the server may change them.
do $$
declare p record;
begin
  for p in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('user_entitlements', 'purchases') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;
alter table public.user_entitlements enable row level security;
alter table public.purchases enable row level security;
create policy "own plan read" on public.user_entitlements for select to authenticated using (auth.uid() = user_id);
create policy "own purchases read" on public.purchases for select to authenticated using (auth.uid() = user_id);
revoke all on public.user_entitlements, public.purchases from anon, authenticated;
grant select on public.user_entitlements, public.purchases to authenticated;
grant all on public.user_entitlements, public.purchases to service_role;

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

-- Check the result: only the two "own ... read" rules should be listed
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('user_entitlements', 'purchases', 'subscribers', 'promo_counts') order by 1, 2;
