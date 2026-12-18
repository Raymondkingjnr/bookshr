-- Email notifications via Resend. When the existing triggers write a notification of one of the types below,
-- this trigger posts the email details to the Next.js route /api/emails/notification, which sends it with Resend.
--   exchange_requested -> book owner     exchange_accepted / exchange_declined -> requester
--   auction_won        -> auction winner
-- pg_net queues the request and sends it after the transaction commits, so rolled-back changes send nothing.
-- The shared secret lives in Vault under 'notification_email_secret' (same value as NOTIFICATION_EMAIL_SECRET
-- in the app's env). Until it exists, no emails are sent.

create extension if not exists pg_net with schema extensions;

create or replace function public.email_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_secret text;
  v_payload jsonb;
begin
  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where name = 'notification_email_secret'
  limit 1;

  if v_secret is null then
    raise warning 'notification email skipped: vault secret notification_email_secret is missing';
    return null;
  end if;

  -- Swap notifications are about the requested book; auction ones carry book_id directly.
  select jsonb_build_object(
    'notificationId', new.id,
    'type', new.type,
    'to', recipient.email,
    'recipientName', recipient.full_name,
    'actorName', actor.full_name,
    'bookId', book.id,
    'bookTitle', book.title,
    'offeredBookTitle', offered.title
  )
  into v_payload
  from public.profiles recipient
  left join public.profiles actor on actor.id = new.actor_id
  left join public.exchanges e on e.id = new.exchange_id
  join public.books book on book.id = coalesce(e.requested_book_id, new.book_id)
  left join public.books offered on offered.id = e.offered_book_id
  where recipient.id = new.user_id
    and recipient.email is not null;

  -- No email address on the profile: the in-app notification is still there.
  if v_payload is null then
    return null;
  end if;

  perform net.http_post(
    url := 'https://bookshr.site/api/emails/notification',
    body := v_payload,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 5000
  );
  return null;
exception
  -- An email problem must never block a swap request, a reply or an auction closing.
  when others then
    raise warning 'notification email failed for %: %', new.id, sqlerrm;
    return null;
end;
$$;

revoke execute on function public.email_notification() from public, anon, authenticated;

create trigger notifications_after_insert_email
  after insert on public.notifications
  for each row
  when (new.type in ('exchange_requested', 'exchange_accepted', 'exchange_declined', 'auction_won'))
  execute function public.email_notification();
