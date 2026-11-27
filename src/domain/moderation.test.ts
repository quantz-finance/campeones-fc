import { describe, expect, it } from 'vitest';
import { cleanReport, reasonsFor } from './moderation';

const ID = '3f2b8c1e-0a4d-4e7a-9b1c-2d3e4f5a6b7c';

describe('reportes (guía 1.2)', () => {
  it('limpia un reporte válido', () => {
    expect(cleanReport({ kind: 'player', targetId: ID, reason: 'offensive', details: '  nombre feo  ' })).toEqual({
      kind: 'player', targetId: ID, reason: 'offensive', details: 'nombre feo',
    });
  });
  it('sin detalles queda null', () => {
    expect(cleanReport({ kind: 'group', targetId: ID, reason: 'spam' }).details).toBeNull();
  });
  it('«Otro motivo» pide contar qué pasa', () => {
    expect(() => cleanReport({ kind: 'group', targetId: ID, reason: 'other', details: '' })).toThrow(/Cuéntanos/);
  });
  it('rechaza ids y motivos inválidos', () => {
    expect(() => cleanReport({ kind: 'player', targetId: 'x', reason: 'spam' })).toThrow();
    expect(() => cleanReport({ kind: 'group', targetId: ID, reason: 'impersonation' })).toThrow(/motivo/);
  });
  it('corta los detalles a 500', () => {
    expect(cleanReport({ kind: 'player', targetId: ID, reason: 'spam', details: 'a'.repeat(900) }).details).toHaveLength(500);
  });
  it('suplantación solo en jugadores', () => {
    expect(reasonsFor('player').some((r) => r.key === 'impersonation')).toBe(true);
    expect(reasonsFor('tournament').some((r) => r.key === 'impersonation')).toBe(false);
  });
});
