import { describe, expect, it } from 'vitest';
import { copyFor, type Kind } from '../../supabase/functions/send-push/copy.ts';
import { noticeCopy, type NoticeKind } from './notices';

const KINDS: NoticeKind[] = [
  'friend_joined', 'friend_request', 'friend_accepted', 'match_challenge', 'match_accepted',
  'match_declined', 'match_report', 'match_disputed', 'match_confirmed', 'match_expired',
];

describe('push: mismos textos y destino que el aviso en la app', () => {
  for (const kind of KINDS) {
    it(kind, () => {
      const matchId = '00000000-0000-4000-8000-000000000001';
      expect(copyFor(kind as Kind, 'Ana María', matchId)).toEqual(noticeCopy({ kind, actorName: 'Ana María', matchId }));
      expect(copyFor(kind as Kind, '', null)).toEqual(noticeCopy({ kind, actorName: '', matchId: null }));
    });
  }
  it('el reto abre el partido', () => {
    expect(copyFor('match_challenge', 'Leo', 'abc').href).toBe('/partido/abc');
  });
});
