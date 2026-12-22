/* =========================================================
   BOTÓN "CONTINUAR CON GOOGLE"
   Se usa al crear la cuenta y al iniciar sesión.

   - Normalmente pinta el botón OFICIAL de Google: la ventana
     se abre desde la web y pone "cangur-menorca.vercel.app".
   - Si la librería de Google no carga, queda nuestro botón
     (plan B): va a Google pasando por Supabase.
   - En "Crear cuenta", mientras no se marque la casilla de
     18 años y condiciones, nuestro botón tapa al oficial y,
     al pulsarlo, marca la casilla en rojo.
   ========================================================= */

import { cargarLibreriaGoogle, crearNonce, ID_CLIENTE_GOOGLE } from '../datos/conexionGoogle.js';
import { iniciarSesionConTokenDeGoogle, iniciarSesionConGoogle } from '../datos/sesion.js';
import { mostrarAviso } from './aviso.js';
import { ponerBotonCargando } from './botonCargando.js';
import { navegarA } from '../utilidades/navegacion.js';
import { obtenerIdiomaActual, t } from '../idiomas/idiomas.js';

const ANCHO_MAXIMO_BOTON_OFICIAL = 400; // lo máximo que deja Google

/* Logo oficial de Google (las 4 piezas de color) */
const LOGO_GOOGLE = `
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/>
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/>
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/>
  </svg>`;

export function crearHtmlBotonGoogle() {
  return `
    <div class="separador-o"><span>${t('google.o')}</span></div>
    <div class="zona-boton-google" id="zonaBotonGoogle">
      <div class="zona-boton-google__oficial" id="botonGoogleOficial"></div>
      <button type="button" id="botonContinuarGoogle" class="boton boton--google boton--ancho">${LOGO_GOOGLE} ${t('google.continuar')}</button>
    </div>`;
}

/**
 * @param {HTMLElement} contenedor
 * @param {object} opciones
 * @param {string|null} opciones.rol             'canguro' / 'cliente' en "Crear cuenta"; null al iniciar sesión
 * @param {() => boolean} [opciones.puedeSeguir] comprueba la casilla de condiciones (la marca en rojo si falta)
 * @param {HTMLInputElement} [opciones.casilla]  la casilla, para destapar el botón oficial al marcarla
 */
export async function activarBotonGoogle(contenedor, { rol = null, puedeSeguir = () => true, casilla = null } = {}) {
  const zona = contenedor.querySelector('#zonaBotonGoogle');
  const botonPropio = zona.querySelector('#botonContinuarGoogle');
  let hayBotonOficial = false;

  // Nuestro botón: si falta la casilla avisa; si no, plan B (por Supabase)
  botonPropio.addEventListener('click', async () => {
    if (!puedeSeguir()) return;
    if (hayBotonOficial) return; // con casilla marcada, el botón oficial ya está destapado
    ponerBotonCargando(botonPropio, true);
    try {
      await iniciarSesionConGoogle(rol); // la página se va a Google
    } catch (error) {
      ponerBotonCargando(botonPropio, false);
      mostrarAviso(t(error.claveTraduccion ?? 'error.conexion'), 'error');
    }
  });

  const libreriaGoogle = await cargarLibreriaGoogle();
  if (!libreriaGoogle || !zona.isConnected) {
    return; // se queda el plan B
  }

  const { nonce, nonceCifrado } = await crearNonce();
  libreriaGoogle.initialize({
    client_id: ID_CLIENTE_GOOGLE,
    nonce: nonceCifrado,
    use_fedcm_for_button: true,
    callback: async ({ credential }) => {
      try {
        await iniciarSesionConTokenDeGoogle({ token: credential, nonce, rol });
      } catch (error) {
        mostrarAviso(t(error.claveTraduccion ?? 'error.conexion'), 'error');
        return;
      }
      navegarA('perfil'); // si es una cuenta nueva sin rol, el router la lleva a elegir rol
    },
  });
  libreriaGoogle.renderButton(zona.querySelector('#botonGoogleOficial'), {
    type: 'standard',
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text: 'continue_with',
    logo_alignment: 'center',
    locale: obtenerIdiomaActual(),
    width: Math.min(zona.clientWidth || ANCHO_MAXIMO_BOTON_OFICIAL, ANCHO_MAXIMO_BOTON_OFICIAL),
  });
  hayBotonOficial = true;
  zona.classList.add('zona-boton-google--oficial');

  // En "Crear cuenta": nuestro botón tapa al oficial hasta que se marca la casilla
  const actualizarTapa = () => zona.classList.toggle('zona-boton-google--tapado', Boolean(casilla) && !casilla.checked);
  actualizarTapa();
  casilla?.addEventListener('change', actualizarTapa);
}
