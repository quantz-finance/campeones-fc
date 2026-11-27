// Qué piezas muestran los carruseles de anuncios.
// Hoy los espacios no tienen anunciantes reales: las piezas de muestra (tacos, canchas, balones…) llevan la etiqueta
// «Anuncio» pero no son de ningún negocio. En el iPhone (App Store, guía 2.3/5.6) solo se muestran las piezas
// «De la casa» de Campeones FC (con enlace dentro de la app) y la lámina «Quiero ver mi anuncio aquí».
// Para volver a mostrar las de muestra en iOS: SAMPLE_ADS = 'all'. Cuando haya un anunciante real, va con su arte.
export type SampleAdsPolicy = 'all' | 'web-only' | 'none';
export function samplePolicy(value: string | undefined): SampleAdsPolicy {
  return value === 'all' || value === 'none' ? value : 'web-only';
}
/** EXPO_PUBLIC_SAMPLE_ADS=none sirve para ver en la web lo mismo que en el iPhone (p. ej. capturas de la App Store). */
export const SAMPLE_ADS: SampleAdsPolicy = samplePolicy(process.env.EXPO_PUBLIC_SAMPLE_ADS);

/** Pieza de la casa = tiene destino dentro de la app (registrar, crear grupo, crear torneo). */
export function isHousePiece(piece: { href: string | null }): boolean {
  return typeof piece.href === 'string' && piece.href.startsWith('/');
}

export function showSampleAds(platform: string, policy: SampleAdsPolicy = SAMPLE_ADS): boolean {
  return policy === 'all' || (policy === 'web-only' && platform === 'web');
}

export function visiblePieces<P extends { href: string | null }>(pieces: P[], showSamples: boolean): P[] {
  return showSamples ? pieces : pieces.filter(isHousePiece);
}
