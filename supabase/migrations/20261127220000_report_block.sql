-- Reportar y bloquear (guía 1.2 de Apple). Solo agrega: dos tablas nuevas, funciones nuevas y triggers nuevos.
-- push_notice se reemplaza por una versión que además calla los avisos entre personas bloqueadas.
-- Rollback: supabase/rollback/20261127220000_report_block.down.sql

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);
create index if not exists user_blocks_blocked_idx on public.user_blocks (blocked_id);
alter table public.user_blocks enable row level security;

drop policy if exists user_blocks_select_own on public.user_blocks;
create policy user_blocks_select_own on public.user_blocks
  for select to authenticated using (blocker_id = (select auth.uid()));
-- Escribir solo por block_user / unblock_user (security definer).
revoke insert, update, delete on public.user_blocks from anon, authenticated;
grant select on public.user_blocks to authenticated;

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_kind text not null check (target_kind in ('player', 'group', 'tournament', 'match')),
  target_id uuid not null,
  reason text not null check (reason in ('offensive', 'impersonation', 'inappropriate_photo', 'cheating', 'spam', 'other')),
  details text check (details is null or char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'actioned', 'dismissed')),
  created_at timestamptz not null default now()
);
create index if not exists content_reports_status_idx on public.content_reports (status, created_at desc);
create index if not exists content_reports_reporter_idx on public.content_reports (reporter_id);
alter table public.content_reports enable row level security;
drop policy if exists content_reports_select_own on public.content_reports;
create policy content_reports_select_own on public.content_reports
  for select to authenticated using (reporter_id = (select auth.uid()));
revoke insert, update, delete on public.content_reports from anon, authenticated;
grant select on public.content_reports to authenticated;

-- ¿Alguno de los dos bloqueó al otro?
create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $fn$
  select exists (
    select 1 from public.user_blocks
     where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$fn$;
revoke all on function public.is_blocked_between(uuid, uuid) from public, anon;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

create or replace function public.block_user(p_user uuid)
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
  if p_user is null or p_user = me then
    raise exception 'No puedes bloquearte a ti.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_user) then
    raise exception 'No encontramos a ese jugador.' using errcode = 'P0002';
  end if;
  insert into public.user_blocks (blocker_id, blocked_id) values (me, p_user)
  on conflict do nothing;
  -- Deja de ser amistad (sin borrar la fila) y se cancelan los retos sin aceptar entre los dos.
  update public.friendships
     set status = 'rejected', responded_at = now()
   where least(requester_id, addressee_id) = least(me, p_user)
     and greatest(requester_id, addressee_id) = greatest(me, p_user)
     and status in ('pending', 'accepted');
  update public.matches
     set status = 'cancelled'
   where status = 'pending_accept'
     and ((player_a_id = me and player_b_id = p_user) or (player_a_id = p_user and player_b_id = me));
end;
$fn$;
revoke all on function public.block_user(uuid) from public, anon;
grant execute on function public.block_user(uuid) to authenticated;

create or replace function public.unblock_user(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para continuar.' using errcode = '42501';
  end if;
  delete from public.user_blocks where blocker_id = auth.uid() and blocked_id = p_user;
end;
$fn$;
revoke all on function public.unblock_user(uuid) from public, anon;
grant execute on function public.unblock_user(uuid) to authenticated;

create or replace function public.report_content(p_kind text, p_target uuid, p_reason text, p_details text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  me uuid := auth.uid();
  new_id uuid;
  recent int;
begin
  if me is null then
    raise exception 'Inicia sesión para continuar.' using errcode = '42501';
  end if;
  select count(*) into recent from public.content_reports
   where reporter_id = me and created_at > now() - interval '1 hour';
  if recent >= 20 then
    raise exception 'Enviaste muchos reportes seguidos. Intenta más tarde.' using errcode = '54000';
  end if;
  insert into public.content_reports (reporter_id, target_kind, target_id, reason, details)
  values (me, p_kind, p_target, p_reason, nullif(btrim(coalesce(p_details, '')), ''))
  returning id into new_id;
  return new_id;
end;
$fn$;
revoke all on function public.report_content(text, uuid, text, text) from public, anon;
grant execute on function public.report_content(text, uuid, text, text) to authenticated;

-- Entre personas bloqueadas no hay solicitudes de amistad ni retos nuevos (en ambos sentidos).
create or replace function public.guard_blocked_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if new.status in ('pending', 'accepted')
     and (tg_op = 'INSERT' or old.status is distinct from new.status)
     and public.is_blocked_between(new.requester_id, new.addressee_id) then
    raise exception 'No puedes conectar con este jugador.' using errcode = '42501';
  end if;
  return new;
end;
$fn$;
drop trigger if exists friendships_block_guard on public.friendships;
create trigger friendships_block_guard
  before insert or update on public.friendships
  for each row execute function public.guard_blocked_friendship();

create or replace function public.guard_blocked_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if new.status = 'pending_accept' and public.is_blocked_between(new.player_a_id, new.player_b_id) then
    raise exception 'No puedes retar a este jugador.' using errcode = '42501';
  end if;
  return new;
end;
$fn$;
drop trigger if exists matches_block_guard on public.matches;
create trigger matches_block_guard
  before insert on public.matches
  for each row execute function public.guard_blocked_match();

-- Avisos: igual que antes, pero sin avisos entre personas bloqueadas.
create or replace function public.push_notice(p_user uuid, p_actor uuid, p_kind text, p_match uuid default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if p_user is null or p_user = p_actor then
    return;
  end if;
  if exists (select 1 from public.profiles where id = p_user and is_demo) then
    return;
  end if;
  if p_actor is not null and public.is_blocked_between(p_user, p_actor) then
    return;
  end if;
  insert into public.notifications (user_id, actor_id, kind, match_id) values (p_user, p_actor, p_kind, p_match);
end;
$function$;

-- Al eliminar una cuenta (RPC o /api/account ponen deleted_at) se van sus bloqueos.
create or replace function public.cleanup_deleted_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  delete from public.user_blocks where blocker_id = new.id or blocked_id = new.id;
  return null;
end;
$fn$;
drop trigger if exists profiles_deleted_cleanup on public.profiles;
create trigger profiles_deleted_cleanup
  after update of deleted_at on public.profiles
  for each row when (new.deleted_at is not null and old.deleted_at is null)
  execute function public.cleanup_deleted_profile();
