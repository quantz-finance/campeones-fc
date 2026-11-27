// Configuración › Seguridad: jugadores bloqueados (con «Desbloquear») y el contacto para reportes.
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { publicContact } from '../content/legal-facts';
import { useApp } from '../state/app-provider';
import { useQuery } from '../state/use-query';
import { MiniButton } from './controls';
import { humanError } from './errors';
import { T } from './text';
import { colors, layout, space } from './theme';

export function BlockedList() {
  const { repo, userId, version } = useApp();
  const query = useQuery(() => (userId ? repo.blockedUsers(userId) : Promise.resolve([])), [repo, userId, version], userId ? `blocked:${userId}` : undefined);
  const [error, setError] = useState<string | null>(null);
  const contact = publicContact();
  const list = query.data ?? [];
  return (
    <View style={styles.wrap}>
      {list.length === 0 ? (
        <T color={colors.muted} style={styles.plain}>
          No has bloqueado a nadie. Puedes bloquear o reportar desde la ficha de un jugador, un grupo o un torneo.
        </T>
      ) : (
        list.map((person) => (
          <View key={person.id} style={styles.row}>
            <View style={styles.flex}>
              <T variant="strong" numberOfLines={1}>
                {person.displayName}
              </T>
              <T variant="tiny" color={colors.muted} style={styles.plain}>
                @{person.username}
              </T>
            </View>
            <MiniButton
              label="Desbloquear"
              onPress={() => {
                setError(null);
                void repo.unblockUser(userId!, person.id).catch((cause: unknown) => setError(humanError(cause)));
              }}
            />
          </View>
        ))
      )}
      {error ? <T color={colors.danger}>{error}</T> : null}
      <T variant="tiny" color={colors.muted} style={styles.plain}>
        Para reportar algo que no esté en la app, escríbenos a{' '}
        <T variant="tiny" color={colors.accentText} style={styles.plain} onPress={() => void Linking.openURL(contact.url)}>
          {contact.label}
        </T>
        .
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: layout.title },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 10 },
  flex: { flex: 1 },
  plain: { textTransform: 'none', letterSpacing: 0 },
});
