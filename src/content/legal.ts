// Textos legales (ES y EN). Revisión final: Harvey (legal).
// Los datos que faltan (responsable, cédula, correo) se llenan en src/content/legal-facts.ts, una línea cada uno.
// Mientras falten, Términos y Privacidad muestran el aviso «Borrador». No se inventan.
// Estos textos describen lo que la app hace HOY: si cambia (p. ej. se activa analítica), actualízalos.
import { contactLine, legalFactsComplete, responsableLine } from './legal-facts';

export type LegalSection = { title: string; body: string[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

export const RESPONSABLE = responsableLine();
export const CONTACTO = contactLine();
/** true mientras falte algún dato de legal-facts.ts: se muestra el aviso «Borrador». */
export const LEGAL_DRAFT = !legalFactsComplete();

export const DRAFT_NOTICE = {
  es: 'BORRADOR. A este texto todavía le faltan datos del responsable y puede cambiar.',
  en: 'DRAFT. This text is still missing the controller’s details and may change.',
};

const UPDATED_ES = '27 de noviembre de 2026';
const UPDATED_EN = 'November 27, 2026';

const TERMS_ES: LegalDoc = {
  title: 'Términos de uso',
  updated: UPDATED_ES,
  intro:
    'Estos Términos explican cómo puedes usar Campeones FC, la app para llevar el marcador de tus partidos 1 contra 1 con tus amigos. Al crear tu cuenta confirmas que los leíste y los aceptas.',
  sections: [
    {
      title: '1. Qué es Campeones FC',
      body: [
        'Campeones FC es gratis. Sirve para registrar partidos de videojuegos entre amigos, confirmar el resultado entre los dos jugadores y ver grupos, torneos, ranking y trofeos.',
        'La verificación de resultados usa la red de prueba (testnet) de Stellar. No hay dinero real, apuestas, premios ni compras dentro de la app.',
        'Campeones FC no está afiliada a ningún videojuego, liga ni a sus empresas. No usamos sus logos ni su arte.',
      ],
    },
    {
      title: '2. Quién puede usarla',
      body: [
        'Necesitas tener al menos 13 años. Si sabemos que una cuenta es de una persona menor de 13 años, la borramos con sus datos.',
        'Si tienes de 13 a 17 años, necesitas el permiso de tu madre, padre o tutor, y ellos deben leer estos Términos y el Aviso de privacidad contigo.',
        'Entras con Cavos (Google, Apple o un código a tu correo). Eres responsable de lo que pase con tu cuenta y tu dispositivo.',
      ],
    },
    {
      title: '3. Cómo te comportas',
      body: [
        'Registra resultados reales. Un resultado cuenta solo cuando los dos jugadores lo confirman.',
        'No toleramos contenido ofensivo ni abusivo. No uses nombres, fotos o mensajes ofensivos, que acosen, que suplanten a otra persona o que no tengas derecho a usar.',
        'No intentes entrar a cuentas ajenas, alterar el ranking ni afectar el funcionamiento de la app.',
      ],
    },
    {
      title: '4. Tu contenido, reportes y bloqueos',
      body: [
        'Lo que subes (nombre de jugador, foto, nombres de grupos y torneos) sigue siendo tuyo. Nos das permiso para mostrarlo dentro de la app a las personas que pueden verlo.',
        'Puedes reportar un jugador, grupo o torneo desde su ficha, y bloquear a un jugador para que ninguno de los dos pueda retar ni enviar solicitudes al otro.',
        'Revisamos los reportes. Podemos quitar el contenido que incumpla estos Términos y suspender o eliminar las cuentas que lo publiquen.',
      ],
    },
    {
      title: '5. Verificación en Stellar',
      body: [
        'Cuando un resultado queda confirmado, guardamos una huella digital (hash) del resultado en la red de prueba de Stellar, que es pública. La huella no lleva tu nombre ni tu correo, pero una vez escrita no se puede borrar de esa red.',
      ],
    },
    {
      title: '6. Cambios, fallas y cierre',
      body: [
        'La app se ofrece tal como está. Puede tener fallas o dejar de estar disponible por un tiempo.',
        'Podemos cambiar estos Términos. Si el cambio es importante, te lo avisaremos.',
        'Puedes dejar de usar la app cuando quieras y eliminar tu cuenta desde Configuración. Podemos suspender cuentas que incumplan estos Términos.',
      ],
    },
    {
      title: '7. Ley aplicable y contacto',
      body: ['Estos Términos se rigen por las leyes de la República de Costa Rica.', `Contacto: ${CONTACTO}.`],
    },
  ],
};

const PRIVACY_ES: LegalDoc = {
  title: 'Aviso de privacidad',
  updated: UPDATED_ES,
  intro:
    'Este Aviso explica qué datos personales trata Campeones FC, para qué y qué derechos tienes, conforme a la Ley N.° 8968 de Protección de la Persona frente al Tratamiento de sus Datos Personales de Costa Rica y su Reglamento.',
  sections: [
    {
      title: '1. Responsable',
      body: [`${RESPONSABLE}.`, `Para cualquier consulta, o para pedir una copia de tus datos o que los borremos, escribe a ${CONTACTO}.`],
    },
    {
      title: '2. Qué datos tratamos',
      body: [
        'De tu entrada con Cavos: tu correo (si lo verificaste), un identificador de tu cuenta de Cavos y, si lo comparte Google o Apple, tu nombre. No recibimos tu contraseña.',
        'De tu billetera: la dirección pública de la billetera de Stellar (red de prueba) que Cavos crea para ti. Las llaves quedan en tu dispositivo y en Cavos; nosotros no las tenemos.',
        'De tu perfil: nombre de jugador, usuario, avatar y, si la subes, una foto. Si las agregas, tus redes sociales.',
        'De tu uso: partidos, resultados, confirmaciones, firmas de resultados, amistades, grupos, torneos, rating Elo, trofeos y avisos.',
        'Reportes y bloqueos: lo que reportas, el motivo y los detalles que escribas, y a quién bloqueas.',
        'Notificaciones: si las permites, un identificador de notificaciones de tu teléfono (de Expo y Apple) para avisarte de retos y resultados.',
        'Si pides un espacio de anuncio: los datos de tu negocio y de contacto que escribes en ese formulario.',
        'Hoy no usamos herramientas de analítica ni de publicidad de terceros, y no rastreamos tu actividad en otras apps o sitios.',
      ],
    },
    {
      title: '3. Para qué los usamos',
      body: [
        'Para crear tu cuenta, mostrar tu perfil a tus amigos y a los miembros de tus grupos, registrar y confirmar partidos, calcular el ranking y mostrar trofeos.',
        'Para verificar resultados en la red de prueba de Stellar (solo una huella digital, sin nombres ni correos).',
        'Para enviarte notificaciones de retos, amistades y resultados, si las permites. Puedes apagarlas en los Ajustes de tu teléfono.',
        'Para revisar reportes, aplicar bloqueos y mantener la app segura.',
        'Para encontrar y arreglar fallas. No vendemos tus datos ni mostramos publicidad de terceros.',
      ],
    },
    {
      title: '4. Tu consentimiento',
      body: [
        'Tratamos tus datos con tu consentimiento libre, expreso e informado, que das al crear tu cuenta y aceptar estos textos (artículo 5 de la Ley 8968).',
        'Puedes retirarlo en cualquier momento eliminando tu cuenta desde Configuración o pidiéndonos que la borremos.',
      ],
    },
    {
      title: '5. Personas menores de edad',
      body: [
        'Campeones FC no es para menores de 13 años. Si sabemos que una cuenta es de una persona menor de 13 años, la borramos con sus datos.',
        'De 13 a 17 años necesitas el permiso de tu madre, padre o tutor. Ellos pueden pedir en cualquier momento ver, corregir o borrar tus datos.',
      ],
    },
    {
      title: '6. Quién más los ve y dónde se guardan',
      body: [
        'Tus amigos y los miembros de tus grupos ven tu nombre de jugador, avatar o foto, tus partidos con ellos y tu posición en el ranking. Tu ficha de jugador tiene un enlace público que puedes compartir.',
        'La página pública de verificación de un partido muestra el resultado, identificadores internos y las direcciones públicas de las billeteras, sin nombres ni correos.',
        'Usamos proveedores para alojar la app y la base de datos (Vercel y Supabase), para la entrada y las billeteras (Cavos), para enviar notificaciones (Expo y Apple) y la red de prueba de Stellar. Sus servidores pueden estar fuera de Costa Rica; solo tratan los datos para darnos ese servicio.',
      ],
    },
    {
      title: '7. Cuánto tiempo',
      body: [
        'Guardamos tus datos mientras tengas tu cuenta. Si la eliminas, quitamos tus datos personales de nuestra base de datos, salvo lo que la ley nos obligue a conservar. Los partidos confirmados quedan para tus rivales, sin tu nombre.',
        'Las huellas digitales ya escritas en la red de Stellar no se pueden borrar, pero sin nuestra base de datos no permiten saber quién jugó.',
      ],
    },
    {
      title: '8. Tus derechos',
      body: [
        'Tienes derecho de acceso, rectificación, supresión (cancelación) y oposición sobre tus datos (artículos 7 y siguientes de la Ley 8968). También puedes pedir una copia de tus datos.',
        `Escríbenos a ${CONTACTO}. Te responderemos en el plazo que fija la ley.`,
        'Si no quedas conforme, puedes acudir a la Agencia de Protección de Datos de los Habitantes (PRODHAB).',
      ],
    },
    {
      title: '9. Seguridad',
      body: [
        'Usamos conexiones cifradas y reglas de acceso en la base de datos para que cada persona vea solo lo que le corresponde. Ningún sistema es infalible; si hubiera un incidente que te afecte, te lo avisaremos.',
      ],
    },
  ],
};

const TERMS_EN: LegalDoc = {
  title: 'Terms of use',
  updated: UPDATED_EN,
  intro:
    'These Terms explain how you can use Campeones FC, the app to keep score of your 1v1 matches with your friends. By creating your account you confirm you read and accept them.',
  sections: [
    { title: '1. What Campeones FC is', body: [
      'Campeones FC is free. It lets you log video game matches between friends, confirm the result between both players and see groups, tournaments, rankings and trophies.',
      'Result verification uses the Stellar test network (testnet). There is no real money, betting, prizes or in-app purchases.',
      'Campeones FC is not affiliated with any video game, league or their companies. We do not use their logos or art.',
    ] },
    { title: '2. Who can use it', body: [
      'You must be at least 13. If we learn an account belongs to someone under 13, we delete it and its data.',
      'If you are 13 to 17, you need permission from your mother, father or guardian, and they should read these Terms and the Privacy notice with you.',
      'You sign in with Cavos (Google, Apple or a code sent to your email). You are responsible for what happens with your account and device.',
    ] },
    { title: '3. How you behave', body: [
      'Log real results. A result only counts when both players confirm it.',
      'We do not tolerate offensive or abusive content. Do not use offensive or harassing names, photos or messages, impersonate someone or use content you have no right to use.',
      'Do not try to access other accounts, tamper with the ranking or disrupt the app.',
    ] },
    { title: '4. Your content, reports and blocking', body: [
      'What you upload (player name, photo, group and tournament names) stays yours. You let us show it in the app to the people who can see it.',
      'You can report a player, group or tournament from its page, and block a player so neither of you can challenge or send requests to the other.',
      'We review reports. We may remove content that breaks these Terms and suspend or delete the accounts that post it.',
    ] },
    { title: '5. Verification on Stellar', body: [
      'When a result is confirmed, we store a digital fingerprint (hash) of it on the Stellar test network, which is public. The fingerprint has no name or email, but once written it cannot be erased from that network.',
    ] },
    { title: '6. Changes, failures and closing', body: [
      'The app is provided as is. It may fail or be unavailable for a while.',
      'We may change these Terms. If the change is important, we will tell you.',
      'You can stop using the app whenever you want and delete your account from Settings. We may suspend accounts that break these Terms.',
    ] },
    { title: '7. Governing law and contact', body: ['These Terms are governed by the laws of the Republic of Costa Rica.', `Contact: ${CONTACTO}.`] },
  ],
};

const PRIVACY_EN: LegalDoc = {
  title: 'Privacy notice',
  updated: UPDATED_EN,
  intro:
    'This notice explains what personal data Campeones FC processes, why, and what rights you have, under Costa Rica Law No. 8968 on the Protection of Individuals regarding the Processing of their Personal Data and its Regulations.',
  sections: [
    { title: '1. Controller', body: [`${RESPONSABLE}.`, `For any question, or to ask for a copy of your data or for us to delete it, write to ${CONTACTO}.`] },
    { title: '2. What data we process', body: [
      'From your Cavos sign-in: your email (if verified), an identifier of your Cavos account and, if Google or Apple share it, your name. We never receive your password.',
      'From your wallet: the public address of the Stellar (test network) wallet Cavos creates for you. The keys stay on your device and with Cavos; we do not have them.',
      'From your profile: player name, username, avatar and, if you upload one, a photo. If you add them, your social links.',
      'From your use: matches, results, confirmations, result signatures, friendships, groups, tournaments, Elo rating, trophies and notices.',
      'Reports and blocks: what you report, the reason and details you write, and who you block.',
      'Notifications: if you allow them, a notification identifier for your phone (from Expo and Apple) to tell you about challenges and results.',
      'If you request an ad space: the business and contact details you type in that form.',
      'Today we do not use third-party analytics or advertising tools, and we do not track you across other apps or websites.',
    ] },
    { title: '3. What we use it for', body: [
      'To create your account, show your profile to your friends and group members, log and confirm matches, compute the ranking and show trophies.',
      'To verify results on the Stellar test network (only a digital fingerprint, no names or emails).',
      'To send you notifications about challenges, friends and results, if you allow them. You can turn them off in your phone’s Settings.',
      'To review reports, apply blocks and keep the app safe.',
      'To find and fix failures. We do not sell your data or show third-party ads.',
    ] },
    { title: '4. Your consent', body: [
      'We process your data with your free, express and informed consent, which you give when you create your account and accept these texts (article 5 of Law 8968).',
      'You can withdraw it at any time by deleting your account from Settings or asking us to delete it.',
    ] },
    { title: '5. Minors', body: [
      'Campeones FC is not for children under 13. If we learn an account belongs to someone under 13, we delete it and its data.',
      'From 13 to 17 you need your parent or guardian’s permission. They can ask at any time to see, correct or delete your data.',
    ] },
    { title: '6. Who else sees it and where it is stored', body: [
      'Your friends and group members see your player name, avatar or photo, your matches with them and your ranking position. Your player page has a public link you can share.',
      'A match’s public verification page shows the result, internal identifiers and public wallet addresses, with no names or emails.',
      'We use providers to host the app and database (Vercel and Supabase), for sign-in and wallets (Cavos), to send notifications (Expo and Apple) and the Stellar test network. Their servers may be outside Costa Rica; they only process data to provide that service.',
    ] },
    { title: '7. How long', body: [
      'We keep your data while you have your account. If you delete it, we remove your personal data from our database, except what the law requires us to keep. Confirmed matches stay for your opponents, without your name.',
      'Fingerprints already written on the Stellar network cannot be erased, but without our database they do not reveal who played.',
    ] },
    { title: '8. Your rights', body: [
      'You have the right to access, rectify, delete (cancel) and object to the processing of your data (articles 7 and following of Law 8968). You can also ask for a copy of your data.',
      `Write to ${CONTACTO}. We will answer within the legal deadline.`,
      'If you are not satisfied, you can contact the Agency for the Protection of Personal Data (PRODHAB).',
    ] },
    { title: '9. Security', body: [
      'We use encrypted connections and database access rules so each person only sees what they should. No system is perfect; if an incident affects you, we will tell you.',
    ] },
  ],
};

export const TERMS = { es: TERMS_ES, en: TERMS_EN };
export const PRIVACY = { es: PRIVACY_ES, en: PRIVACY_EN };
