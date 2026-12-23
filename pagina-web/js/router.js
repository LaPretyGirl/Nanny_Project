/* =========================================================
   ROUTER
   Decide qué pantalla se pinta según la URL (#/perfil, #/chats...).
   Para añadir una pantalla nueva: créala en /pantallas y
   añádela a la lista RUTAS.

   Con sesión iniciada, antes de pintar se descargan los datos
   de Supabase (ver datos/cargaDatos.js).

   Si la función de una pantalla devuelve otra función, esa se
   llama al salir de la pantalla (ej: dejar de escuchar mensajes).

   Quien entró con Google y aún no ha dicho si es canguro o
   familia, va siempre a #/elegir-rol hasta que lo elija.
   ========================================================= */

import { hayCuentaConectada, obtenerUsuarioActual, faltaElegirRol } from './datos/sesion.js';
import { cargarDatosDeLaCuenta } from './datos/cargaDatos.js';
import { pintarBarraNavegacion, actualizarNumerosAvisos } from './componentes/barraNavegacion.js';
import { empezarAvisosEnDirecto, EVENTO_NOVEDADES } from './datos/avisosEnDirecto.js';
import { mostrarAviso } from './componentes/aviso.js';
import { navegarA } from './utilidades/navegacion.js';
import { EVENTO_CAMBIO_IDIOMA, t } from './idiomas/idiomas.js';

import { pintarPantallaBienvenida } from './pantallas/pantallaBienvenida.js';
import { pintarPantallaRegistro, pintarPantallaRegistroCuenta } from './pantallas/pantallaRegistro.js';
import { pintarPantallaInicioSesion } from './pantallas/pantallaInicioSesion.js';
import { pintarPantallaRecuperar } from './pantallas/pantallaRecuperar.js';
import { pintarPantallaPerfil } from './pantallas/pantallaPerfil.js';
import { pintarPantallaCompletarPerfil } from './pantallas/pantallaCompletarPerfil.js';
import { pintarPantallaEditarPerfil } from './pantallas/pantallaEditarPerfil.js';
import { pintarPantallaChatsEnDirecto } from './pantallas/pantallaChats.js';
import { pintarPantallaConversacion } from './pantallas/pantallaConversacion.js';
import { pintarPantallaBusqueda } from './pantallas/pantallaBusqueda.js';
import { pintarPantallaDetalleCanguro } from './pantallas/pantallaDetalleCanguro.js';
import { pintarPantallaAjustes } from './pantallas/pantallaAjustes.js';
import { pintarPantallaElegirRol } from './pantallas/pantallaElegirRol.js';
import { pintarPantallaContratar } from './pantallas/pantallaContratar.js';
import { pintarPantallaContratacionesEnDirecto } from './pantallas/pantallaContrataciones.js';
import { pintarPantallaResena } from './pantallas/pantallaResena.js';
import { pintarPantallaRevisarCertificados } from './pantallas/pantallaRevisarCertificados.js';
import { pintarPantallaDenunciar } from './pantallas/pantallaDenunciar.js';
import { pintarPantallaTutorial } from './pantallas/pantallaTutorial.js';
import { pintarPantallaPrivacidad, pintarPantallaCondiciones } from './pantallas/pantallaLegal.js';

/**
 * patron:   expresión que debe cumplir la ruta (lo que va tras "#/")
 * pintar:   función de la pantalla
 * seccion:  pestaña de la barra que se marca (null = sin barra)
 * publica:  true si es SOLO para quien no ha iniciado sesión (registro, entrar)
 * paraTodos: true si se ve con y sin sesión (textos legales; sin sesión, sin barra)
 * sinRecargar: true si no necesita datos frescos (no los vuelve a descargar)
 */
const RUTAS = [
  { patron: /^bienvenida$/, pintar: pintarPantallaBienvenida, seccion: null, publica: true },
  { patron: /^registro$/, pintar: pintarPantallaRegistro, seccion: null, publica: true },
  { patron: /^registro\/(canguro|cliente)$/, pintar: pintarPantallaRegistroCuenta, seccion: null, publica: true },
  { patron: /^iniciar-sesion$/, pintar: pintarPantallaInicioSesion, seccion: null, publica: true },
  { patron: /^recuperar$/, pintar: pintarPantallaRecuperar, seccion: null, publica: true },
  { patron: /^perfil$/, pintar: pintarPantallaPerfil, seccion: 'perfil' },
  { patron: /^perfil\/editar$/, pintar: pintarPantallaEditarPerfil, seccion: 'ajustes' },
  { patron: /^completar-perfil\/([23])$/, pintar: pintarPantallaCompletarPerfil, seccion: 'perfil' },
  { patron: /^chats$/, pintar: pintarPantallaChatsEnDirecto, seccion: 'chats' },
  { patron: /^chats\/([\w-]+)$/, pintar: pintarPantallaConversacion, seccion: 'chats' },
  { patron: /^busqueda$/, pintar: pintarPantallaBusqueda, seccion: 'busqueda' },
  { patron: /^canguro\/([\w-]+)$/, pintar: pintarPantallaDetalleCanguro, seccion: 'busqueda' },
  { patron: /^ajustes$/, pintar: pintarPantallaAjustes, seccion: 'ajustes' },
  { patron: /^revisar-certificados$/, pintar: pintarPantallaRevisarCertificados, seccion: 'ajustes' },
  { patron: /^elegir-rol$/, pintar: pintarPantallaElegirRol, seccion: null },
  { patron: /^contratar\/([\w-]+)$/, pintar: pintarPantallaContratar, seccion: 'busqueda' },
  { patron: /^contrataciones(?:\/(espera|aceptadas|hechas))?$/, pintar: pintarPantallaContratacionesEnDirecto, seccion: 'reservas' },
  { patron: /^resena\/([\w-]+)$/, pintar: pintarPantallaResena, seccion: 'reservas' },
  { patron: /^denunciar\/([\w-]+)$/, pintar: pintarPantallaDenunciar, seccion: null },
  { patron: /^tutorial(?:\/(canguro|cliente)(?:\/(\d+))?)?$/, pintar: pintarPantallaTutorial, seccion: null, paraTodos: true, sinRecargar: true },
  { patron: /^privacidad$/, pintar: pintarPantallaPrivacidad, seccion: 'ajustes', paraTodos: true },
  { patron: /^condiciones$/, pintar: pintarPantallaCondiciones, seccion: 'ajustes', paraTodos: true },
];

const RUTA_ELEGIR_ROL = 'elegir-rol';

const RUTA_INICIO_CON_SESION = 'perfil';
const RUTA_INICIO_SIN_SESION = 'bienvenida';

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
  const necesitaSesion = !rutaEncontrada.publica && !rutaEncontrada.paraTodos;
  if (necesitaSesion && !haySesion) {
    navegarA(RUTA_INICIO_SIN_SESION);
    return;
  }
  // Con sesión no tiene sentido volver a registrarse
  if (rutaEncontrada.publica && haySesion) {
    navegarA(RUTA_INICIO_CON_SESION);
    return;
  }

  // Con sesión: descargar los datos de Supabase antes de pintar
  if (haySesion) {
    pintarCargando(contenidoPantalla);
    try {
      if (!(rutaEncontrada.sinRecargar && obtenerUsuarioActual())) {
        await cargarDatosDeLaCuenta();
      }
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
    // Cuenta nueva de Google: primero elegir canguro o familia (los textos legales sí se pueden leer)
    const estaEnElegirRol = rutaActual === RUTA_ELEGIR_ROL;
    if (faltaElegirRol() && !estaEnElegirRol && !rutaEncontrada.paraTodos) {
      navegarA(RUTA_ELEGIR_ROL);
      return;
    }
    if (!faltaElegirRol() && estaEnElegirRol) {
      navegarA(RUTA_INICIO_CON_SESION);
      return;
    }
    // Mensajes y peticiones nuevas en directo (solo se conecta una vez)
    empezarAvisosEnDirecto(obtenerUsuarioActual().id);
  }

  limpiarPantallaActual?.();
  limpiarPantallaActual = null;

  const parametros = rutaActual.match(rutaEncontrada.patron).slice(1);
  pintarBarraNavegacion(haySesion && !faltaElegirRol() ? rutaEncontrada.seccion : null);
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
  // Cuando llega un mensaje o una petición, se ponen al día los numeritos de la barra
  window.addEventListener(EVENTO_NOVEDADES, () => {
    if (hayCuentaConectada()) actualizarNumerosAvisos();
  });
  gestionarCambioDeRuta();
}
