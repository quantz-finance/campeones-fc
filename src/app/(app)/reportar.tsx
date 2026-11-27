// Reportar un jugador, grupo, torneo o partido (guía 1.2 de Apple). Va a public.content_reports.
import { useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { publicContact } from '../../content/legal-facts';
import { isReportKind, reasonsFor, REPORT_DETAILS_MAX, REPORT_KIND_LABEL, type ReportReason } from '../../domain/moderation';
import { useApp } from '../../state/app-provider';
import { SectionHead } from '../../ui/broadcast';
import { Banner, Button, Chip, Field } from '../../ui/controls';
import { humanError } from '../../ui/errors';
import { back } from '../../ui/nav';
import { Screen, Top } from '../../ui/screen';
import { T } from '../../ui/text';
import { colors, layout, space } from '../../ui/theme';

export default function ReportScreen() {
  const params = useLocalSearchParams<{ kind?: string; id?: string; name?: string }>();
  const { repo, userId } = useApp();
  const kind = isReportKind(params.kind) ? params.kind : 'player';
  const targetId = String(params.id ?? '');
  const name = String(params.name ?? '').trim();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const contact = publicContact();
  const label = REPORT_KIND_LABEL[kind];

  async function send() {
    if (!reason) {
      setError('Elige un motivo.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await repo.reportContent(userId!, { kind, targetId, reason, details });
      setSent(true);
    } catch (cause) {
      setError(humanError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Top title={`Reportar ${label}`} kicker={name || 'Campeones FC'} back />
      {sent ? (
        <View style={styles.block}>
          <Banner tone="accent" title="Gracias por avisarnos" body="Recibimos tu reporte. El equipo lo revisa y, si incumple las reglas, quitamos el contenido o suspendemos la cuenta." />
          {kind === 'player' ? (
            <T color={colors.muted} style={styles.plain}>
              Si no quieres saber más de este jugador, también puedes bloquearlo desde su ficha.
            </T>
          ) : null}
          <Button label="Listo" onPress={() => back()} />
        </View>
      ) : (
        <>
          <View style={styles.block}>
            <SectionHead title="¿Qué pasa?" />
            <View style={styles.chips}>
              {reasonsFor(kind).map((r) => (
                <Chip key={r.key} label={r.label} active={reason === r.key} onPress={() => setReason(r.key)} />
              ))}
            </View>
          </View>
          <Field
            label={reason === 'other' ? 'Cuéntanos qué pasa' : 'Detalles (opcional)'}
            value={details}
            onChangeText={setDetails}
            placeholder="Escribe aquí"
            autoCapitalize="sentences"
            maxLength={REPORT_DETAILS_MAX}
            multiline
          />
          {error ? <Banner tone="danger" title="No se pudo enviar" body={error} /> : null}
          <Button label={busy ? 'Enviando…' : 'Enviar reporte'} pending={busy} disabled={busy} onPress={() => void send()} />
        </>
      )}
      <T variant="tiny" color={colors.muted} style={styles.plain}>
        ¿Algo urgente? Escríbenos a{' '}
        <T variant="tiny" color={colors.accentText} style={styles.plain} onPress={() => void Linking.openURL(contact.url)}>
          {contact.label}
        </T>
        .
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: layout.title },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  plain: { textTransform: 'none', letterSpacing: 0 },
});
