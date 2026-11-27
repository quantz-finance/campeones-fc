// Reportar contenido y bloquear jugadores (guía 1.2 de Apple). Los reportes llegan a public.content_reports.
import { DomainError } from './errors';

export type ReportKind = 'player' | 'group' | 'tournament' | 'match';
export type ReportReason = 'offensive' | 'impersonation' | 'inappropriate_photo' | 'cheating' | 'spam' | 'other';

export type ContentReportInput = { kind: ReportKind; targetId: string; reason: ReportReason; details?: string | null };

export const REPORT_DETAILS_MAX = 500;

export const REPORT_KIND_LABEL: Record<ReportKind, string> = {
  player: 'jugador',
  group: 'grupo',
  tournament: 'torneo',
  match: 'partido',
};

/** Motivos en el orden en que se muestran. «Resultado falso» solo tiene sentido en jugadores y partidos. */
export const REPORT_REASONS: { key: ReportReason; label: string; kinds?: ReportKind[] }[] = [
  { key: 'offensive', label: 'Nombre o contenido ofensivo' },
  { key: 'inappropriate_photo', label: 'Foto inapropiada' },
  { key: 'impersonation', label: 'Se hace pasar por otra persona', kinds: ['player'] },
  { key: 'cheating', label: 'Resultados falsos o trampa', kinds: ['player', 'match', 'tournament'] },
  { key: 'spam', label: 'Spam o acoso' },
  { key: 'other', label: 'Otro motivo' },
];

export function reasonsFor(kind: ReportKind) {
  return REPORT_REASONS.filter((r) => !r.kinds || r.kinds.includes(kind));
}

const KINDS: ReportKind[] = ['player', 'group', 'tournament', 'match'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isReportKind(value: unknown): value is ReportKind {
  return typeof value === 'string' && (KINDS as string[]).includes(value);
}

/** Valida y limpia un reporte antes de mandarlo. Lanza DomainError con un texto para la persona. */
export function cleanReport(input: ContentReportInput): ContentReportInput {
  if (!isReportKind(input.kind)) throw new DomainError('invalid_report', 'No sabemos qué quieres reportar.');
  if (!UUID.test(input.targetId)) throw new DomainError('invalid_report', 'No encontramos lo que quieres reportar.');
  if (!reasonsFor(input.kind).some((r) => r.key === input.reason)) throw new DomainError('invalid_report', 'Elige un motivo.');
  const details = (input.details ?? '').trim().slice(0, REPORT_DETAILS_MAX);
  if (input.reason === 'other' && details.length < 3) throw new DomainError('invalid_report', 'Cuéntanos brevemente qué pasa.');
  return { kind: input.kind, targetId: input.targetId, reason: input.reason, details: details || null };
}
