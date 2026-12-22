/* =========================================================
   ROUTER
   Decide qué pantalla se pinta según la URL (#/perfil, #/chats...).
   Para añadir una pantalla nueva: créala en /pantallas y
   añádela a la lista RUTAS.

   Con sesión iniciada, antes de pintar se descargan los datos
   de Supabase (ver datos/cargaDatos.js).

   Si la función de una pantalla devuelve otra función, esa se
   llama al salir de la pantalla (ej: dejar de escuchar mensajes).
   ========================================================= */

import { hayCuentaConectada, obtenerUsuarioActual } from './datos/sesion.js';
import { cargarDatosDeLaCuenta } from './datos/cargaDatos.js';
import { pintarBarraNavegacion } from './componentes/barraNavegacion.js';
import { mostrarAviso } from './componentes/aviso.js';
import { navegarA } from './utilidades/navegacion.js';
import { EVENTO_CAMBIO_IDIOMA, t } from './idiomas/idiomas.js';

import { pintarPantallaRegistro, pintarPantallaRegistroCuenta } from './pantallas/pantallaRegistro.js';
import { pintarPantallaInicioSesion } from './pantallas/pantallaInicioSesion.js';
import { pintarPantallaPerfil } from './pantallas/pantallaPerfil.js';
import { pintarPantallaCompletarPerfil } from './pantallas/pantallaCompletarPerfil.js';
import { pintarPantallaEditarPerfil } from './pantallas/pantallaEditarPerfil.js';
import { pintarPantallaChats } from './pantallas/pantallaChats.js';
import { pintarPantallaConversacion } from './pantallas/pantallaConversacion.js';
import { pintarPantallaBusqueda } from './pantallas/pantallaBusqueda.js';
import { pintarPantallaDetalleCanguro } from './pantallas/pantallaDetalleCanguro.js';
import { pintarPantallaAjustes } from './pantallas/pantallaAjustes.js';

/**
 * patron:   expresión que debe cumplir la ruta (lo que va tras "#/")
 * pintar:   función de la pantalla
 * seccion:  pestaña de la barra que se marca (null = sin barra)
 * publica:  true si se puede ver sin haber iniciado sesión
 */
const RUTAS = [
  { patron: /^registro$/, pintar: pintarPantallaRegistro, seccion: null, publica: true },
  { patron: /^registro\/(canguro|cliente)$/, pintar: pintarPantallaRegistroCuenta, seccion: null, publica: true },
  { patron: /^iniciar-sesion$/, pintar: pintarPantallaInicioSesion, seccion: null, publica: true },
  { patron: /^perfil$/, pintar: pintarPantallaPerfil, seccion: 'perfil' },
  { patron: /^perfil\/editar$/, pintar: pintarPantallaEditarPerfil, seccion: 'perfil' },
  { patron: /^completar-perfil\/([23])$/, pintar: pintarPantallaCompletarPerfil, seccion: 'perfil' },
  { patron: /^chats$/, pintar: pintarPantallaChats, seccion: 'chats' },
  { patron: /^chats\/([\w-]+)$/, pintar: pintarPantallaConversacion, seccion: 'chats' },
  { patron: /^busqueda$/, pintar: pintarPantallaBusqueda, seccion: 'busqueda' },
  { patron: /^canguro\/([\w-]+)$/, pintar: pintarPantallaDetalleCanguro, seccion: 'busqueda' },
  { patron: /^ajustes$/, pintar: pintarPantallaAjustes, seccion: 'ajustes' },
];

const RUTA_INICIO_CON_SESION = 'perfil';
const RUTA_INICIO_SIN_SESION = 'registro';

function obtenerRutaActual() {
  return decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));
}

/** Cuenta los cambios de ruta, para no pintar una pantalla vieja si se ha cambiado mientras cargaba */
let numeroCambioDeRuta = 0;
/** Lo que hay que hacer al salir de la pantalla actual (o null) */
let limpiarPantallaActual = null;

function pintarCargando(contenedor) {
  if (!contenedor.firstElementChild) {
    contenedor.innerHTML = `<p class="pantalla-cargando" aria-busy="true">${t('comun.cargando')}</p>`;
  }
}

async function gestionarCambioDeRuta() {
  const numeroEsteCambio = ++numeroCambioDeRuta;
  const rutaActual = obtenerRutaActual();
  const haySesion = hayCuentaConectada();
  const contenidoPantalla = document.getElementById('contenidoPantalla');

  const rutaEncontrada = RUTAS.find((ruta) => ruta.patron.test(rutaActual));

  // Ruta desconocida o vacía → a la pantalla de inicio que toque
  if (!rutaEncontrada) {
    navegarA(haySesion ? RUTA_INICIO_CON_SESION : RUTA_INICIO_SIN_SESION);
    return;
  }
  // Sin sesión solo se pueden ver las rutas públicas (la primera vez: registro)
  if (!rutaEncontrada.publica && !haySesion) {
    navegarA(RUTA_INICIO_SIN_SESION);
    return;
  }
  // Con sesión no tiene sentido volver a registrarse
  if (rutaEncontrada.publica && haySesion) {
    navegarA(RUTA_INICIO_CON_SESION);
    return;
  }

  // Con sesión: descargar los datos de Supabase antes de pintar
  if (!rutaEncontrada.publica) {
    pintarCargando(contenidoPantalla);
    try {
      await cargarDatosDeLaCuenta();
    } catch {
      mostrarAviso(t('error.conexion'), 'error');
    }
    if (numeroEsteCambio !== numeroCambioDeRuta) {
      return; // mientras cargaba, la persona ya se fue a otra pantalla
    }
    if (!obtenerUsuarioActual()) {
      contenidoPantalla.innerHTML = `<p class="pantalla-cargando">${t('error.conexion')}</p>`;
      return;
    }
  }

  limpiarPantallaActual?.();
  limpiarPantallaActual = null;

  const parametros = rutaActual.match(rutaEncontrada.patron).slice(1);
  pintarBarraNavegacion(rutaEncontrada.seccion);
  window.scrollTo(0, 0);
  const limpieza = rutaEncontrada.pintar(contenidoPantalla, ...parametros);
  if (typeof limpieza === 'function') {
    limpiarPantallaActual = limpieza;
  }
}

export function iniciarRouter() {
  window.addEventListener('hashchange', gestionarCambioDeRuta);
  // Al cambiar de idioma se vuelve a pintar la pantalla actual con los textos nuevos
  window.addEventListener(EVENTO_CAMBIO_IDIOMA, gestionarCambioDeRuta);
  gestionarCambioDeRuta();
}
