-- Auction notifications: the owner hears about each new bid; when close_ended_auctions (pg_cron, every minute)
-- picks a winner, both the winner and the owner are told. Rows are written only by these SECURITY DEFINER
-- triggers; the existing RLS + column grant on notifications still apply.

alter type public.notification_type add value if not exists 'bid_placed';
alter type public.notification_type add value if not exists 'auction_won';
alter type public.notification_type add value if not exists 'auction_sold';

alter table public.notifications
  alter column exchange_id drop not null,
  add column book_id uuid references public.books (id) on delete cascade,
  add constraint notifications_subject_check check (exchange_id is not null or book_id is not null);

create index notifications_book_id_idx on public.notifications (book_id);

create or replace function public.notify_bid_placed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, actor_id, book_id, type)
  select b.owner_id, new.bidder_id, new.book_id, 'bid_placed'
  from public.books b
  where b.id = new.book_id;
  return null;
end;
$$;

revoke execute on function public.notify_bid_placed() from public, anon, authenticated;

create trigger bids_after_insert_notify
  after insert on public.bids
  for each row execute function public.notify_bid_placed();

create or replace function public.notify_auction_won()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, actor_id, book_id, type)
  values
    (new.winner_id, new.owner_id, new.id, 'auction_won'),
    (new.owner_id, new.winner_id, new.id, 'auction_sold');
  return null;
end;
$$;

revoke execute on function public.notify_auction_won() from public, anon, authenticated;

-- winner_id only changes inside close_ended_auctions (books_guard blocks clients from setting it).
create trigger books_after_winner_notify
  after update of winner_id on public.books
  for each row
  when (old.winner_id is null and new.winner_id is not null)
  execute function public.notify_auction_won();
