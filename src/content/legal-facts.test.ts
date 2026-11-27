import { describe, expect, it } from 'vitest';
import { contactLine, legalFactsComplete, publicContact, responsableLine } from './legal-facts';
import { PRIVACY, TERMS } from './legal';

const filled = { responsable: 'Nombre Legal', cedula: 'cédula 1-1111-1111', contactEmail: 'hola@ejemplo.com' };
const empty = { responsable: '', cedula: '', contactEmail: '' };

describe('datos legales', () => {
  it('con los tres datos deja de ser borrador', () => {
    expect(legalFactsComplete(filled)).toBe(true);
    expect(legalFactsComplete(empty)).toBe(false);
    expect(legalFactsComplete({ ...filled, contactEmail: 'no-es-correo' })).toBe(false);
  });
  it('mientras falten, se marcan como pendientes (no se inventan)', () => {
    expect(responsableLine(empty)).toMatch(/PENDIENTE/);
    expect(contactLine(empty)).toMatch(/PENDIENTE/);
    expect(responsableLine(filled)).toBe('Nombre Legal, cédula 1-1111-1111');
  });
  it('el contacto visible nunca muestra «PENDIENTE»', () => {
    expect(publicContact(empty).label).not.toMatch(/PENDIENTE/);
    expect(publicContact(filled).url).toBe('mailto:hola@ejemplo.com');
  });
  it('privacidad describe la app de hoy: sin PostHog ni casillas de consentimiento', () => {
    const text = JSON.stringify([PRIVACY, TERMS]);
    expect(text).not.toMatch(/PostHog/);
    expect(text).not.toMatch(/marcar las casillas|ticking the boxes|año de nacimiento|birth year/);
    expect(text).not.toMatch(/fase de prueba|test phase/);
    expect(text).toMatch(/Expo y Apple/);
    expect(text).toMatch(/reportar/);
  });
});
