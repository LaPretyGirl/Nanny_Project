/* =========================================================
   ROUTER
   Decide qué pantalla se pinta según la URL (#/perfil, #/chats...).
   Para añadir una pantalla nueva: créala en /pantallas y
   añádela a la lista RUTAS.
   ========================================================= */

import { obtenerUsuarioActual } from './datos/sesion.js';
import { pintarBarraNavegacion } from './componentes/barraNavegacion.js';
import { navegarA } from './utilidades/navegacion.js';
import { EVENTO_CAMBIO_IDIOMA } from './idiomas/idiomas.js';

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

function gestionarCambioDeRuta() {
  const rutaActual = obtenerRutaActual();
  const haySesion = Boolean(obtenerUsuarioActual());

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

  const parametros = rutaActual.match(rutaEncontrada.patron).slice(1);
  const contenidoPantalla = document.getElementById('contenidoPantalla');

  pintarBarraNavegacion(rutaEncontrada.seccion);
  window.scrollTo(0, 0);
  rutaEncontrada.pintar(contenidoPantalla, ...parametros);
}

export function iniciarRouter() {
  window.addEventListener('hashchange', gestionarCambioDeRuta);
  // Al cambiar de idioma se vuelve a pintar la pantalla actual con los textos nuevos
  window.addEventListener(EVENTO_CAMBIO_IDIOMA, gestionarCambioDeRuta);
  gestionarCambioDeRuta();
}
