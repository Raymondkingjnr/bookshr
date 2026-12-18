-- In-app notifications for swap requests.
-- Rows are written only by the trigger below (SECURITY DEFINER); clients can read their own rows
-- and set read_at, nothing else.

create type public.notification_type as enum ('exchange_requested', 'exchange_accepted', 'exchange_declined');

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  type public.notification_type not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create index notifications_user_unread_idx on public.notifications (user_id) where read_at is null;
create index notifications_actor_id_idx on public.notifications (actor_id);
create index notifications_exchange_id_idx on public.notifications (exchange_id);

alter table public.notifications enable row level security;

create policy "Users read their own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Clients may only change read_at; inserts and deletes come from the trigger alone.
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create or replace function public.notify_exchange_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'pending' then
      insert into public.notifications (user_id, actor_id, exchange_id, type)
      values (new.owner_id, new.requester_id, new.id, 'exchange_requested');
    end if;
  elsif old.status = 'pending' and new.status in ('accepted', 'declined') then
    -- Also fires for the requests respond_to_exchange auto-declines when another one is accepted.
    insert into public.notifications (user_id, actor_id, exchange_id, type)
    values (
      new.requester_id,
      new.owner_id,
      new.id,
      case new.status
        when 'accepted' then 'exchange_accepted'::public.notification_type
        else 'exchange_declined'::public.notification_type
      end
    );
  end if;
  return null;
end;
$$;

revoke execute on function public.notify_exchange_change() from public, anon, authenticated;

create trigger exchanges_after_change_notify
  after insert or update of status on public.exchanges
  for each row execute function public.notify_exchange_change();

-- Live delivery to the header bell; Realtime applies the select policy above.
alter publication supabase_realtime add table public.notifications;
