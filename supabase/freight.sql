-- Freight Dispatch. Run in Supabase: SQL Editor > New query > paste > Run. Safe to run more than once.
-- Every person sees only their own loads, contacts and delivery papers.

create table if not exists public.freight_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('customer', 'driver', 'truck')),
  name text not null check (char_length(name) between 1 and 120),
  phone text check (char_length(phone) <= 40),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.freight_loads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ref text not null check (char_length(ref) between 1 and 40),
  status text not null default 'booked' check (status in ('booked', 'on_road', 'delivered', 'invoiced', 'paid', 'cancelled')),
  customer_id uuid, driver_id uuid, truck_id uuid,
  pickup text not null check (char_length(pickup) <= 160),
  dropoff text not null check (char_length(dropoff) <= 160),
  pickup_on date, deliver_on date,
  distance numeric check (distance >= 0),
  unit text not null default 'km' check (unit in ('km', 'mi')),
  currency text not null default 'ZAR' check (currency in ('ZAR', 'USD', 'GBP', 'EUR')),
  price numeric not null default 0 check (price >= 0),
  fuel numeric not null default 0 check (fuel >= 0),
  tolls numeric not null default 0 check (tolls >= 0),
  driver_cost numeric not null default 0 check (driver_cost >= 0),
  other_cost numeric not null default 0 check (other_cost >= 0),
  invoice_no text check (char_length(invoice_no) <= 60),
  papers_path text,
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  -- a load can only point to contacts of the same person
  foreign key (customer_id, user_id) references public.freight_contacts (id, user_id) on delete set null (customer_id),
  foreign key (driver_id, user_id) references public.freight_contacts (id, user_id) on delete set null (driver_id),
  foreign key (truck_id, user_id) references public.freight_contacts (id, user_id) on delete set null (truck_id)
);
create index if not exists freight_loads_user_idx on public.freight_loads (user_id, created_at desc);
create index if not exists freight_contacts_user_idx on public.freight_contacts (user_id);

alter table public.freight_contacts enable row level security;
alter table public.freight_loads enable row level security;
drop policy if exists "own contacts" on public.freight_contacts;
drop policy if exists "own loads" on public.freight_loads;
create policy "own contacts" on public.freight_contacts for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own loads" on public.freight_loads for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.freight_contacts, public.freight_loads from anon;
grant select, insert, update, delete on public.freight_contacts, public.freight_loads to authenticated;

-- Private storage for delivery papers. Each person has their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('delivery-papers', 'delivery-papers', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "own delivery papers" on storage.objects;
create policy "own delivery papers" on storage.objects for all to authenticated
  using (bucket_id = 'delivery-papers' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'delivery-papers' and (storage.foldername(name))[1] = auth.uid()::text);
