// send-push: envía por Expo Push Service el aviso recién creado en public.notifications.
// Lo llama el trigger notifications_push (pg_net) con { id }. No usa secreto: solo acepta un aviso real,
// de los últimos 10 minutos, y lo reclama una sola vez con push_sent_at, así que no sirve para mandar otra cosa.
import { createClient } from 'npm:@supabase/supabase-js@2';

import { copyFor, type Kind } from './copy.ts';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  let id = '';
  try {
    id = String(((await req.json()) as { id?: unknown }).id ?? '');
  } catch {
    return json(400, { error: 'body' });
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json(400, { error: 'id' });

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  // Reclamo atómico: si otro llamado ya lo envió (o es viejo), no hay fila.
  const { data: notice, error } = await db
    .from('notifications')
    .update({ push_sent_at: new Date().toISOString() })
    .eq('id', id)
    .is('push_sent_at', null)
    .gte('created_at', since)
    .select('id, user_id, actor_id, kind, match_id')
    .maybeSingle();
  if (error) return json(500, { error: 'claim' });
  if (!notice) return json(200, { sent: 0, reason: 'claimed_or_stale' });

  const [{ data: tokens }, { data: actor }, { count: unread }] = await Promise.all([
    db.from('push_tokens').select('token').eq('user_id', notice.user_id),
    notice.actor_id
      ? db.from('profiles').select('display_name').eq('id', notice.actor_id).maybeSingle()
      : Promise.resolve({ data: null }),
    db.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', notice.user_id).is('read_at', null),
  ]);
  if (!tokens?.length) return json(200, { sent: 0, reason: 'no_tokens' });

  const copy = copyFor(notice.kind as Kind, (actor as { display_name?: string } | null)?.display_name ?? '', notice.match_id);
  const messages = tokens.map(({ token }) => ({
    to: token,
    title: copy.title,
    body: copy.body,
    sound: 'default',
    badge: unread ?? 1,
    data: { href: copy.href, noticeId: notice.id, kind: notice.kind },
  }));
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(messages),
  });
  const out = (await res.json().catch(() => ({}))) as { data?: { status: string; details?: { error?: string } }[] };
  // Tokens que Apple/Expo ya no reconocen (app borrada): se limpian.
  const dead = (out.data ?? [])
    .map((ticket, i) => (ticket.status === 'error' && ticket.details?.error === 'DeviceNotRegistered' ? messages[i].to : null))
    .filter((t): t is string => !!t);
  if (dead.length) await db.from('push_tokens').delete().in('token', dead);
  return json(200, { sent: messages.length - dead.length, dead: dead.length, status: res.status });
});
