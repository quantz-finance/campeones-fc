// Notificaciones push en iPhone (Expo Push Service). El servidor manda el push cuando se crea un aviso
// (trigger notifications_push -> Edge Function send-push). Aquí: permiso, token, banner en primer plano y toque.
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { PushRegistrar } from './push';

export type { PushRegistrar } from './push';
export { safePushHref } from './push';
import { safePushHref } from './push';

// Con la app abierta también se ve el banner (además del aviso dentro de la app).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

let currentToken: string | null = null;

function projectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  return extra?.eas?.projectId ?? Constants.easConfig?.projectId;
}

export async function enablePush(registrar: PushRegistrar): Promise<string | null> {
  if (!Device.isDevice) return null; // el simulador no recibe push
  try {
    let { status } = await Notifications.getPermissionsAsync();
    if (status === 'undetermined') {
      status = (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } })).status;
    }
    if (status !== 'granted') return null;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: projectId() });
    await registrar.register(token, Platform.OS === 'android' ? 'android' : 'ios');
    currentToken = token;
    return token;
  } catch {
    // Sin push (sin permiso de Apple todavía, sin red, etc.): los avisos dentro de la app siguen igual.
    return null;
  }
}

export async function disablePush(registrar: PushRegistrar): Promise<void> {
  const token = currentToken;
  currentToken = null;
  await Notifications.setBadgeCountAsync(0).catch(() => false);
  if (token) await registrar.unregister(token).catch(() => undefined);
}

export function listenPushTaps(open: (href: string) => void): () => void {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const href = safePushHref(response?.notification.request.content.data?.href);
    if (href) open(href);
  };
  // La app estaba cerrada y se abrió con el toque: se abre una sola vez.
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    Notifications.clearLastNotificationResponse();
    handle(last);
  }
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    handle(response);
    Notifications.clearLastNotificationResponse();
  });
  return () => sub.remove();
}

export async function setAppBadge(count: number): Promise<void> {
  await Notifications.setBadgeCountAsync(Math.max(0, count)).catch(() => false);
}
