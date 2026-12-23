/* =========================================================
   ENVIAR NOTIFICACIÓN (función de Vercel, no se carga en la web)
   La llama solo Supabase (función "notificar"), que ya ha decidido
   a quién avisar. Aquí se escribe el texto en su idioma y se envía
   a Apple, Google, Mozilla o Microsoft, que lo hacen llegar al móvil.

   Variables de Vercel (secretas, ver supabase/README.md):
   NOTIFICACIONES_CLAVE     la misma que hay en Supabase
   VAPID_CLAVE_PUBLICA      la misma que js/datos/notificaciones.js
   VAPID_CLAVE_PRIVADA
   ========================================================= */

import { timingSafeEqual } from 'node:crypto';
import { sendNotification } from 'web-push';

const WEB = 'https://cangur-menorca.vercel.app';
const DIRECCION_SUPABASE = 'https://uyebtpibvelgfkkdwelq.supabase.co';
const CLAVE_PUBLICA_SUPABASE = 'sb_publishable_reZ2ft0gGYHjm3954zDM0g_4Zltyqna';
const HORAS_DE_ESPERA = 24; // si el móvil está apagado, se intenta durante un día

/** Solo se envía a los servicios oficiales de notificaciones */
const SERVICIOS = ['fcm.googleapis.com', '.push.apple.com', '.push.services.mozilla.com', '.notify.windows.com'];

/** tipo → { idioma: texto }. {nombre} es la otra persona. Nunca lleva lo que pone el mensaje */
const TEXTOS = {
  mensaje: { es: '💬 {nombre} te ha escrito', ca: '💬 {nombre} t\'ha escrit', en: '💬 {nombre} sent you a message', fr: '💬 {nombre} vous a écrit', it: '💬 {nombre} ti ha scritto', de: '💬 {nombre} hat dir geschrieben' },
  peticion: { es: '📅 {nombre} te pide canguro. Entra para contestar', ca: '📅 {nombre} et demana cangur. Entra per contestar', en: '📅 {nombre} would like to book you. Open to reply', fr: '📅 {nombre} vous demande une garde. Ouvrez pour répondre', it: '📅 {nombre} ti chiede come babysitter. Apri per rispondere', de: '📅 {nombre} möchte dich buchen. Öffnen zum Antworten' },
  aceptada: { es: '✅ {nombre} ha aceptado tu petición', ca: '✅ {nombre} ha acceptat la teva petició', en: '✅ {nombre} accepted your request', fr: '✅ {nombre} a accepté votre demande', it: '✅ {nombre} ha accettato la tua richiesta', de: '✅ {nombre} hat deine Anfrage angenommen' },
  rechazada: { es: '{nombre} no puede ese día. Busca otra canguro', ca: '{nombre} no pot aquell dia. Cerca una altra cangur', en: '{nombre} can\'t make it that day. Find another babysitter', fr: '{nombre} n\'est pas disponible ce jour-là. Cherchez une autre baby-sitter', it: '{nombre} non può quel giorno. Cerca un\'altra babysitter', de: '{nombre} kann an dem Tag nicht. Suche einen anderen Babysitter' },
  cancelada: { es: '❌ {nombre} ha cancelado una reserva', ca: '❌ {nombre} ha cancel·lat una reserva', en: '❌ {nombre} cancelled a booking', fr: '❌ {nombre} a annulé une réservation', it: '❌ {nombre} ha annullato una prenotazione', de: '❌ {nombre} hat eine Buchung abgesagt' },
  certificado_nuevo: { es: '🛡️ Hay que revisar a mano el certificado de {nombre}', ca: '🛡️ S\'ha de revisar a mà el certificat de {nombre}', en: '🛡️ {nombre}\'s certificate needs a manual check', fr: '🛡️ Le certificat de {nombre} est à vérifier à la main', it: '🛡️ Il certificato di {nombre} va controllato a mano', de: '🛡️ Das Zeugnis von {nombre} muss von Hand geprüft werden' },
  certificado_medio_ano: { es: '⏰ Tu certificado se verificó hace medio año. Dentro de 6 meses caducará', ca: '⏰ El teu certificat es va verificar fa mig any. D\'aquí a 6 mesos caducarà', en: '⏰ Your certificate was verified six months ago. It expires in 6 months', fr: '⏰ Votre certificat a été vérifié il y a six mois. Il expire dans 6 mois', it: '⏰ Il tuo certificato è stato verificato sei mesi fa. Scade tra 6 mesi', de: '⏰ Dein Zeugnis wurde vor einem halben Jahr bestätigt. Es läuft in 6 Monaten ab' },
  certificado_caducado: { es: '⏰ Tu certificado ha caducado y ya no sale la insignia. Sube uno nuevo', ca: '⏰ El teu certificat ha caducat i ja no surt la insígnia. Puja\'n un de nou', en: '⏰ Your certificate has expired and the badge is gone. Upload a new one', fr: '⏰ Votre certificat a expiré et le badge a disparu. Envoyez-en un nouveau', it: '⏰ Il tuo certificato è scaduto e il badge non c\'è più. Caricane uno nuovo', de: '⏰ Dein Zeugnis ist abgelaufen, das Abzeichen ist weg. Lade ein neues hoch' },
  certificado_verificado: { es: '✅ Tu certificado está verificado', ca: '✅ El teu certificat està verificat', en: '✅ Your certificate is verified', fr: '✅ Votre certificat est vérifié', it: '✅ Il tuo certificato è verificato', de: '✅ Dein Zeugnis ist bestätigt' },
  certificado_rechazado: { es: 'Tu certificado no era válido. Sube otro', ca: 'El teu certificat no era vàlid. Puja\'n un altre', en: 'Your certificate was not valid. Upload another', fr: 'Votre certificat n\'était pas valide. Envoyez-en un autre', it: 'Il tuo certificato non era valido. Caricane un altro', de: 'Dein Zeugnis war ungültig. Lade ein neues hoch' },
  denuncia: { es: '🚩 Hay una denuncia nueva. Mírala en Supabase', ca: '🚩 Hi ha una denúncia nova. Mira-la a Supabase', en: '🚩 New report. Check it in Supabase', fr: '🚩 Nouveau signalement. Consultez Supabase', it: '🚩 Nuova segnalazione. Guardala in Supabase', de: '🚩 Neue Meldung. Sieh in Supabase nach' },
  prueba: { es: '🧸 ¡Listo! Así te avisaremos', ca: '🧸 Fet! Així t\'avisarem', en: '🧸 Done! This is how we will notify you', fr: '🧸 C\'est fait ! Voici comment nous vous préviendrons', it: '🧸 Fatto! Ti avviseremo così', de: '🧸 Fertig! So benachrichtigen wir dich' },
};

function esClaveCorrecta(cabecera = '') {
  const esperada = Buffer.from(`Bearer ${process.env.NOTIFICACIONES_CLAVE}`);
  const recibida = Buffer.from(cabecera);
  return Boolean(process.env.NOTIFICACIONES_CLAVE) && esperada.length === recibida.length && timingSafeEqual(esperada, recibida);
}

function esServicioOficial(direccion) {
  try {
    const { protocol, hostname } = new URL(direccion);
    return protocol === 'https:' && SERVICIOS.some((servicio) => (servicio.startsWith('.') ? hostname.endsWith(servicio) : hostname === servicio));
  } catch {
    return false;
  }
}

/** El móvil ya no existe (app borrada o permiso quitado): se olvida */
async function borrarCaducada(direccion) {
  await fetch(`${DIRECCION_SUPABASE}/rest/v1/rpc/borrar_suscripcion_caducada`, {
    method: 'POST',
    headers: { apikey: CLAVE_PUBLICA_SUPABASE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ la_direccion: direccion, la_clave: process.env.NOTIFICACIONES_CLAVE }),
  });
}

export default async function enviarNotificacion(peticion, respuesta) {
  if (peticion.method !== 'POST') return respuesta.status(405).end();
  if (!esClaveCorrecta(peticion.headers.authorization)) return respuesta.status(401).end();

  const { tipo, nombre = '', ruta = '', etiqueta = '', moviles = [] } = peticion.body ?? {};
  if (!TEXTOS[tipo] || !Array.isArray(moviles)) return respuesta.status(400).end();

  const resultado = { enviadas: 0, caducadas: 0, fallidas: 0, motivos: [] };
  await Promise.all(moviles.slice(0, 10).map(async (movil) => {
    if (!esServicioOficial(movil.direccion)) {
      resultado.fallidas += 1;
      return;
    }
    const texto = (TEXTOS[tipo][movil.idioma] ?? TEXTOS[tipo].es).replace('{nombre}', () => nombre);
    try {
      await sendNotification(
        { endpoint: movil.direccion, keys: { p256dh: movil.p256dh, auth: movil.auth } },
        JSON.stringify({ texto, ruta, etiqueta }),
        {
          vapidDetails: { subject: WEB, publicKey: process.env.VAPID_CLAVE_PUBLICA, privateKey: process.env.VAPID_CLAVE_PRIVADA },
          TTL: HORAS_DE_ESPERA * 3600,
          urgency: 'high',
          timeout: 8000,
        },
      );
      resultado.enviadas += 1;
    } catch (error) {
      if ([404, 410].includes(error.statusCode)) {
        resultado.caducadas += 1;
        await borrarCaducada(movil.direccion).catch(() => {});
      } else {
        resultado.fallidas += 1;
        // Se ve en Supabase: select * from net._http_response
        const motivo = `${new URL(movil.direccion).hostname}: ${error.statusCode ?? error.message} ${String(error.body ?? '').slice(0, 100)}`;
        resultado.motivos.push(motivo);
        console.error('Notificación no enviada', tipo, motivo);
      }
    }
  }));
  return respuesta.status(200).json(resultado);
}
