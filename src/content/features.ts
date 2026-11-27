// Banderas de funciones (cambiar aquí, una línea).
export const features = {
  /**
   * «Subir tu foto» como logo de grupo/torneo. El bucket `photos` de campeones-fc (migración 20261026030000_photos,
   * ya aplicada: público de lectura, 300 KB, webp/jpeg/png, escritura solo dueño del grupo o creador del torneo)
   * ya existe, y el botón de foto ya estaba en las pantallas de grupo y torneo. Pon false para ocultarlo.
   */
  logoPhotoUpload: true,
  /**
   * «Entrar con usuario de prueba» en el iPhone (build de TestFlight / App Store). Apagado: en la App Store se entra
   * con Apple, Google o correo. Sigue en la web y en el development build, y aparece solo si Cavos no está configurado
   * (para no dejar la app sin entrada). Pon true para mostrarlo también en el iPhone.
   */
  testUserOnNative: false,
} as const;

/** ¿Se muestra «Entrar con usuario de prueba»? */
export function testUserVisible(opts: { platform: string; dev: boolean; cavosReady: boolean; flag?: boolean }): boolean {
  if (opts.platform === 'web' || opts.dev || !opts.cavosReady) return true;
  return opts.flag ?? features.testUserOnNative;
}
