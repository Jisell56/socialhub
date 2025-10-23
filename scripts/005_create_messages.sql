-- Create message_requests table
create table if not exists public.message_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(sender_id, receiver_id)
);

-- Create messages table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.message_requests enable row level security;
alter table public.messages enable row level security;

-- Policies for message_requests
create policy "message_requests_select_own"
  on public.message_requests for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "message_requests_insert_own"
  on public.message_requests for insert
  with check (auth.uid() = sender_id);

create policy "message_requests_update_receiver"
  on public.message_requests for update
  using (auth.uid() = receiver_id);

-- Policies for messages
create policy "messages_select_own"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "messages_insert_own"
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.message_requests
      where (sender_id = auth.uid() and receiver_id = messages.receiver_id and status = 'accepted')
      or (sender_id = messages.receiver_id and receiver_id = auth.uid() and status = 'accepted')
    )
  );

create policy "messages_update_receiver"
  on public.messages for update
  using (auth.uid() = receiver_id);
