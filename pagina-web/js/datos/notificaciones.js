/* =========================================================
   NOTIFICACIONES EN EL MÓVIL (también con la app cerrada)
   Cada móvil o navegador que da permiso se apunta en Supabase.
   A quién y cuándo se avisa lo decide Supabase (migración
   ..._notificaciones.sql) y lo envía api/enviar-notificacion.js.
   Quien enseña la notificación es trabajadorSinConexion.js.

   En iPhone solo existen con la app instalada en la pantalla de inicio.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { esIphoneOIpad, estaInstalada } from '../utilidades/instalacionApp.js';
import { obtenerIdiomaActual, EVENTO_CAMBIO_IDIOMA } from '../idiomas/idiomas.js';

/** Clave PÚBLICA (la privada está en Vercel). Si cambia, todo el mundo tiene que volver a activarlas */
const VAPID_CLAVE_PUBLICA = 'BD0TAeFZVy-54zKcRU52S-GJ8GClpO0mdYWUZHMfwqitfKoIfW0HXwj-djvAd8kLHhueZ4Hs7LWUt01C0EjK_Xw';

/** ¿Están preparadas en Supabase? Se pregunta una vez por cuenta */
let estanPreparadas = false;
let cuentaPreguntada = null;

export async function cargarNotificaciones() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || cuentaPreguntada === session.user.id) return;
  const { data, error } = await supabase.rpc('hay_notificaciones');
  if (error) return;
  cuentaPreguntada = session.user.id;
  estanPreparadas = data === true;
  ponerAlDiaNotificaciones(); // sin esperar
}

const elNavegadorPuede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function obtenerSuscripcion() {
  if (!elNavegadorPuede()) return null;
  const registro = await navigator.serviceWorker.getRegistration();
  return (await registro?.pushManager.getSubscription()) ?? null;
}

/**
 * 'activadas' | 'desactivadas' | 'bloqueadas' (la persona dijo que no: solo se cambia en los ajustes del móvil)
 * 'instalar' (iPhone sin instalar la app) | 'noDisponibles' (navegador antiguo o sin preparar)
 */
export async function obtenerEstadoNotificaciones() {
  if (!estanPreparadas) return 'noDisponibles';
  if (esIphoneOIpad() && !estaInstalada()) return 'instalar';
  if (!elNavegadorPuede()) return 'noDisponibles';
  if (Notification.permission === 'denied') return 'bloqueadas';
  return Notification.permission === 'granted' && await obtenerSuscripcion() ? 'activadas' : 'desactivadas';
}

async function guardarSuscripcion(suscripcion) {
  const { endpoint, keys } = suscripcion.toJSON();
  comprobarRespuesta(await supabase.rpc('guardar_suscripcion', {
    la_direccion: endpoint, la_p256dh: keys.p256dh, la_auth: keys.auth, el_idioma: obtenerIdiomaActual(),
  }));
}

/** Pide permiso, apunta este móvil y envía una de prueba. Hay que llamarla al pulsar un botón */
export async function activarNotificaciones() {
  if (await Notification.requestPermission() !== 'granted') return false;
  const registro = await navigator.serviceWorker.ready;
  const suscripcion = await registro.pushManager.getSubscription()
    ?? await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_CLAVE_PUBLICA });
  await guardarSuscripcion(suscripcion);
  await supabase.rpc('probar_notificacion');
  return true;
}

export async function desactivarNotificaciones() {
  const suscripcion = await obtenerSuscripcion();
  if (!suscripcion) return;
  comprobarRespuesta(await supabase.rpc('quitar_suscripcion', { la_direccion: suscripcion.endpoint }));
  await suscripcion.unsubscribe();
}

/** Al cerrar sesión, este móvil deja de recibir lo de esa cuenta (que falle no impide salir) */
export async function olvidarNotificacionesDeEsteMovil() {
  try {
    await desactivarNotificaciones();
  } catch {
    // Sin conexión: al entrar otra cuenta y activarlas, el móvil pasa a ser suyo
  }
}

/** Al abrir la app o cambiar de idioma: por si el navegador ha renovado la suscripción */
async function ponerAlDiaNotificaciones() {
  if (!estanPreparadas) return;
  const suscripcion = await obtenerSuscripcion().catch(() => null);
  if (suscripcion && Notification.permission === 'granted') await guardarSuscripcion(suscripcion).catch(() => {});
}
window.addEventListener(EVENTO_CAMBIO_IDIOMA, ponerAlDiaNotificaciones);
