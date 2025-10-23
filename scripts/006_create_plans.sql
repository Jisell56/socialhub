-- Create plans table
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  location_name text,
  latitude double precision,
  longitude double precision,
  event_date timestamp with time zone not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create plan_attendees table
create table if not exists public.plan_attendees (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'going' check (status in ('going', 'maybe', 'not_going')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(plan_id, user_id)
);

-- Enable RLS
alter table public.plans enable row level security;
alter table public.plan_attendees enable row level security;

-- Policies for plans
create policy "plans_select_all"
  on public.plans for select
  using (true);

create policy "plans_insert_own"
  on public.plans for insert
  with check (auth.uid() = creator_id);

create policy "plans_update_own"
  on public.plans for update
  using (auth.uid() = creator_id);

create policy "plans_delete_own"
  on public.plans for delete
  using (auth.uid() = creator_id);

-- Policies for plan_attendees
create policy "plan_attendees_select_all"
  on public.plan_attendees for select
  using (true);

create policy "plan_attendees_insert_own"
  on public.plan_attendees for insert
  with check (auth.uid() = user_id);

create policy "plan_attendees_update_own"
  on public.plan_attendees for update
  using (auth.uid() = user_id);

create policy "plan_attendees_delete_own"
  on public.plan_attendees for delete
  using (auth.uid() = user_id);
