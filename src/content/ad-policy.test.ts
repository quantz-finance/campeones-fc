import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { isHousePiece, samplePolicy, showSampleAds, visiblePieces } from './ad-policy';

const generated = readFileSync(new URL('./ads.generated.ts', import.meta.url), 'utf8');
const pieces = [...generated.matchAll(/\{ id: "([^"]+)", alt: "[^"]*", headline: "[^"]*", href: (null|"[^"]*")/g)].map((m) => ({
  id: m[1],
  href: m[2] === 'null' ? null : m[2].slice(1, -1),
}));

describe('anuncios en el iPhone: sin piezas de muestra', () => {
  it('en iOS solo quedan las piezas de la casa (con destino dentro de la app)', () => {
    expect(showSampleAds('ios')).toBe(false);
    const ads = pieces.filter((p) => !p.id.endsWith('quiero-mi-anuncio'));
    const shown = visiblePieces(ads, false);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((p) => p.href?.startsWith('/'))).toBe(true);
    expect(shown.map((p) => p.id).sort()).toEqual(['inicio-copas-4-de-la-casa', 'inicio-ficha-4-de-la-casa', 'inicio-franja-4-registra-partido']);
  });
  it('en la web siguen todas (se decide con SAMPLE_ADS)', () => {
    expect(showSampleAds('web')).toBe(true);
    expect(showSampleAds('ios', 'all')).toBe(true);
    expect(showSampleAds('web', 'none')).toBe(false);
  });
  it('una pieza sin enlace o con enlace externo no es de la casa', () => {
    expect(isHousePiece({ href: null })).toBe(false);
    expect(isHousePiece({ href: 'https://x.com' })).toBe(false);
    expect(isHousePiece({ href: '/jugar' })).toBe(true);
  });
  it('la variable de entorno solo acepta all / none', () => {
    expect(samplePolicy(undefined)).toBe('web-only');
    expect(samplePolicy('none')).toBe('none');
    expect(samplePolicy('raro')).toBe('web-only');
  });
});
