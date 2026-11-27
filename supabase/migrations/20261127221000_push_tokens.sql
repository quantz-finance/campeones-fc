-- Notificaciones push (Expo Push Service). Solo agrega: tabla push_tokens, columna notifications.push_sent_at,
-- pg_net y un trigger que, al crearse un aviso, le pide a la Edge Function send-push que lo envíe.
-- La Edge Function no necesita secreto: solo recibe el id del aviso, lo reclama una sola vez
-- (push_sent_at) y solo si es reciente, así que no se puede usar para mandar otra cosa.
-- Rollback: supabase/rollback/20261127221000_push_tokens.down.sql

create extension if not exists pg_net with schema extensions;

create table if not exists public.push_tokens (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null default 'ios' check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_tokens_user_idx on public.push_tokens (user_id);
alter table public.push_tokens enable row level security;
drop policy if exists push_tokens_select_own on public.push_tokens;
create policy push_tokens_select_own on public.push_tokens
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.push_tokens from anon, authenticated;
grant select on public.push_tokens to authenticated;

alter table public.notifications add column if not exists push_sent_at timestamptz;

-- El token de este teléfono queda con la cuenta que entró (si otra cuenta lo tenía, pasa a esta).
create or replace function public.register_push_token(p_token text, p_platform text default 'ios')
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Inicia sesión para continuar.' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles where id = me and (is_demo or deleted_at is not null)) then
    return;
  end if;
  insert into public.push_tokens (token, user_id, platform)
  values (p_token, me, coalesce(p_platform, 'ios'))
  on conflict (token) do update set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end;
$fn$;
revoke all on function public.register_push_token(text, text) from public, anon;
grant execute on function public.register_push_token(text, text) to authenticated;

create or replace function public.unregister_push_token(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
end;
$fn$;
revoke all on function public.unregister_push_token(text) from public, anon;
grant execute on function public.unregister_push_token(text) to authenticated;

-- Al crearse un aviso para alguien con teléfono registrado, se llama a send-push (asíncrono, no frena la escritura).
create or replace function public.queue_push_for_notice()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if exists (select 1 from public.push_tokens where user_id = new.user_id) then
    perform net.http_post(
      url := 'https://ncduberxgrvgbkruhkvr.supabase.co/functions/v1/send-push',
      body := jsonb_build_object('id', new.id),
      headers := '{"Content-Type": "application/json"}'::jsonb,
      timeout_milliseconds := 5000
    );
  end if;
  return null;
exception when others then
  -- Un fallo del envío nunca debe impedir el aviso dentro de la app.
  return null;
end;
$fn$;
drop trigger if exists notifications_push on public.notifications;
create trigger notifications_push
  after insert on public.notifications
  for each row execute function public.queue_push_for_notice();

-- Al eliminar una cuenta se borran sus tokens (el trigger de report_block ya limpia bloqueos).
create or replace function public.cleanup_deleted_push_tokens()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  delete from public.push_tokens where user_id = new.id;
  return null;
end;
$fn$;
drop trigger if exists profiles_deleted_push_cleanup on public.profiles;
create trigger profiles_deleted_push_cleanup
  after update of deleted_at on public.profiles
  for each row when (new.deleted_at is not null and old.deleted_at is null)
  execute function public.cleanup_deleted_push_tokens();
