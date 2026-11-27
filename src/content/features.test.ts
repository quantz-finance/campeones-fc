import { describe, expect, it } from 'vitest';
import { testUserVisible } from './features';

describe('«Entrar con usuario de prueba»', () => {
  it('no aparece en el iPhone de la App Store', () => {
    expect(testUserVisible({ platform: 'ios', dev: false, cavosReady: true })).toBe(false);
  });
  it('sigue en la web, en desarrollo y si Cavos no está configurado', () => {
    expect(testUserVisible({ platform: 'web', dev: false, cavosReady: true })).toBe(true);
    expect(testUserVisible({ platform: 'ios', dev: true, cavosReady: true })).toBe(true);
    expect(testUserVisible({ platform: 'ios', dev: false, cavosReady: false })).toBe(true);
  });
  it('la bandera lo vuelve a mostrar', () => {
    expect(testUserVisible({ platform: 'ios', dev: false, cavosReady: true, flag: true })).toBe(true);
  });
});
