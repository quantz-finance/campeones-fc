-- Deshace 20261127221000_push_tokens.sql. OJO: borra los tokens guardados (los teléfonos se vuelven a registrar solos).
-- pg_net se deja instalado (no estorba y otras cosas podrían usarlo).
drop trigger if exists profiles_deleted_push_cleanup on public.profiles;
drop function if exists public.cleanup_deleted_push_tokens();
drop trigger if exists notifications_push on public.notifications;
drop function if exists public.queue_push_for_notice();
drop function if exists public.unregister_push_token(text);
drop function if exists public.register_push_token(text, text);
alter table public.notifications drop column if exists push_sent_at;
drop table if exists public.push_tokens;
