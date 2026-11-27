// Datos legales que solo Rolando puede dar. Al llenarlos (una línea cada uno) desaparece el aviso «Borrador»
// de Términos y Privacidad y el correo aparece en Términos, Privacidad, Reportar y Configuración.
// TODO(Rolando): nombre legal del responsable (persona o empresa), su cédula (física o jurídica) y el correo
// donde recibirás solicitudes de privacidad y reportes. Harvey debe dar el visto bueno al texto final.
export const LEGAL_FACTS = {
  /** p. ej. 'Rolando Argüello Lizano' o el nombre de la empresa. */
  responsable: '',
  /** p. ej. 'cédula 1-2345-6789' o 'cédula jurídica 3-101-123456'. */
  cedula: '',
  /** p. ej. 'hola@campeonesfc.app'. */
  contactEmail: '',
};

/** Sitio de soporte (también es la URL de soporte en App Store Connect). */
export const SUPPORT_URL = 'https://campeonesfc.app';

export function legalFactsComplete(facts = LEGAL_FACTS): boolean {
  return Boolean(facts.responsable.trim() && facts.cedula.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(facts.contactEmail.trim()));
}

export function responsableLine(facts = LEGAL_FACTS): string {
  return facts.responsable.trim() && facts.cedula.trim()
    ? `${facts.responsable.trim()}, ${facts.cedula.trim()}`
    : '[PENDIENTE: nombre legal y cédula del responsable]';
}

export function contactLine(facts = LEGAL_FACTS): string {
  return facts.contactEmail.trim() || '[PENDIENTE: correo de contacto]';
}

/** Contacto visible fuera de los textos legales (Reportar, Configuración): nunca muestra «[PENDIENTE]». */
export function publicContact(facts = LEGAL_FACTS): { label: string; url: string } {
  const email = facts.contactEmail.trim();
  return email ? { label: email, url: `mailto:${email}` } : { label: 'campeonesfc.app', url: SUPPORT_URL };
}
