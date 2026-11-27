-- Deshace 20261127220000_report_block.sql. OJO: borra los bloqueos y reportes guardados.
drop trigger if exists profiles_deleted_cleanup on public.profiles;
drop function if exists public.cleanup_deleted_profile();
drop trigger if exists matches_block_guard on public.matches;
drop function if exists public.guard_blocked_match();
drop trigger if exists friendships_block_guard on public.friendships;
drop function if exists public.guard_blocked_friendship();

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
  insert into public.notifications (user_id, actor_id, kind, match_id) values (p_user, p_actor, p_kind, p_match);
end;
$function$;

drop function if exists public.report_content(text, uuid, text, text);
drop function if exists public.unblock_user(uuid);
drop function if exists public.block_user(uuid);
drop function if exists public.is_blocked_between(uuid, uuid);
drop table if exists public.content_reports;
drop table if exists public.user_blocks;
