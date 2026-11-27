// «Reportar» y «Bloquear» (guía 1.2 de Apple) en la ficha de un jugador, un grupo o un torneo.
// Solo con cuenta y nunca sobre lo propio.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ReportKind } from '../domain/moderation';
import { useApp } from '../state/app-provider';
import { useQuery } from '../state/use-query';
import { Banner, Button } from './controls';
import { humanError } from './errors';
import { push } from './nav';
import { T } from './text';
import { colors, layout, space } from './theme';

export function reportHref(kind: ReportKind, id: string, name: string) {
  return `/reportar?kind=${kind}&id=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}` as const;
}

/** ¿Bloqueé a este jugador? (para ocultar «Cara a cara» y mostrar el aviso en su ficha). */
export function useBlocked(playerId: string): { blocked: boolean; ready: boolean } {
  const { repo, userId, version } = useApp();
  const query = useQuery(
    () => (userId ? repo.blockedUsers(userId) : Promise.resolve([])),
    [repo, userId, version],
    userId ? `blocked:${userId}` : undefined,
  );
  const list = query.data ?? [];
  return { blocked: list.some((p) => p.id === playerId), ready: !query.loading };
}

export function SafetyActions({ kind, id, name, ownerId }: { kind: ReportKind; id: string; name: string; ownerId?: string | null }) {
  const { repo, userId } = useApp();
  const { blocked } = useBlocked(kind === 'player' ? id : '');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!userId || (kind === 'player' && id === userId) || (ownerId && ownerId === userId)) return null;

  async function toggleBlock() {
    setBusy(true);
    setError(null);
    try {
      if (blocked) await repo.unblockUser(userId!, id);
      else await repo.blockUser(userId!, id);
      setConfirm(false);
    } catch (cause) {
      setError(humanError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      {kind === 'player' && blocked ? (
        <Banner title="Bloqueaste a este jugador" body="No pueden retarse ni enviarse solicitudes, y no recibes sus avisos." />
      ) : null}
      {confirm ? (
        <View style={styles.confirm}>
          <T color={colors.muted} style={styles.plain}>
            Si bloqueas a {name || 'este jugador'}, dejan de ser amigos, se cancelan los retos sin aceptar y ninguno de los dos podrá retar ni
            enviar solicitudes al otro. Puedes desbloquearlo en Configuración.
          </T>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button label="Cancelar" tone="ghost" onPress={() => setConfirm(false)} />
            </View>
            <View style={styles.flex}>
              <Button label={busy ? 'Bloqueando…' : 'Bloquear'} tone="danger" pending={busy} disabled={busy} onPress={() => void toggleBlock()} />
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Button label="Reportar" tone="ghost" onPress={() => push(reportHref(kind, id, name))} />
          </View>
          {kind === 'player' ? (
            <View style={styles.flex}>
              <Button
                label={blocked ? (busy ? 'Desbloqueando…' : 'Desbloquear') : 'Bloquear'}
                tone={blocked ? 'ghost' : 'danger'}
                pending={busy}
                disabled={busy}
                onPress={() => (blocked ? void toggleBlock() : setConfirm(true))}
              />
            </View>
          ) : null}
        </View>
      )}
      {error ? <Banner tone="danger" title="No se pudo completar" body={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: layout.title, marginTop: space.sm },
  confirm: { gap: layout.title },
  row: { flexDirection: 'row', gap: layout.button },
  flex: { flex: 1 },
  plain: { textTransform: 'none', letterSpacing: 0 },
});
