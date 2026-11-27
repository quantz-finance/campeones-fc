// Notificaciones push: en la web no hay (la PWA usa los avisos en la app). La versión de iPhone está en push.native.ts.
export type PushRegistrar = {
  register(token: string, platform: 'ios' | 'android'): Promise<void>;
  unregister(token: string): Promise<void>;
};

/** Pide permiso (una vez), obtiene el token de Expo y lo guarda. Devuelve el token o null. */
export async function enablePush(_registrar: PushRegistrar): Promise<string | null> {
  return null;
}

/** Al cerrar sesión: este teléfono deja de recibir los avisos de esa cuenta. */
export async function disablePush(_registrar: PushRegistrar): Promise<void> {}

/** Al tocar una notificación se abre su destino (data.href). Devuelve la función para dejar de escuchar. */
export function listenPushTaps(_open: (href: string) => void): () => void {
  return () => {};
}

/** Pone el número del ícono de la app igual a los avisos sin leer. */
export async function setAppBadge(_count: number): Promise<void> {}

/** Solo rutas internas conocidas: un push nunca abre otra cosa. */
export function safePushHref(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return /^\/(partido\/[0-9a-zA-Z-]{1,64}|amigos|avisos)$/.test(value) ? value : null;
}
