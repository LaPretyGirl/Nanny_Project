/* =========================================================
   PANTALLA: MIS RESERVAS (contrataciones)
   #/contrataciones → se abre desde "Mi perfil".
   - Canguro: peticiones por contestar, próximas y anteriores
   - Familia: sus peticiones, próximas y anteriores
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  obtenerContratacionesDeUsuario, haTerminado, ESTADOS_CONTRATACION, marcarReservasComoVistas,
} from '../datos/contrataciones.js';
import { EVENTO_NOVEDADES, TIPOS_NOVEDAD } from '../datos/avisosEnDirecto.js';
import { actualizarNumerosAvisos } from '../componentes/barraNavegacion.js';
import { ROLES } from '../datos/constantes.js';
import { crearHtmlTarjetaContratacion, activarTarjetasContratacion } from '../componentes/tarjetaContratacion.js';
import { t } from '../idiomas/idiomas.js';

/** Reparte las contrataciones en las 3 secciones de la pantalla */
function separarEnSecciones(contrataciones) {
  const esPendiente = (una) => una.estado === ESTADOS_CONTRATACION.PENDIENTE && !haTerminado(una);
  const esProxima = (una) => una.estado === ESTADOS_CONTRATACION.ACEPTADA && !haTerminado(una);
  return {
    pendientes: contrataciones.filter(esPendiente),
    proximas: contrataciones.filter(esProxima),
    // Anteriores: de la más reciente a la más antigua
    anteriores: contrataciones.filter((una) => !esPendiente(una) && !esProxima(una)).reverse(),
  };
}

function crearHtmlSeccion(titulo, contrataciones, miId) {
  if (contrataciones.length === 0) return '';
  return `
    <section class="seccion">
      <h2 class="titulo-seccion">${titulo}</h2>
      <div class="lista-contrataciones">
        ${contrataciones.map((contratacion) => crearHtmlTarjetaContratacion(contratacion, miId)).join('')}
      </div>
    </section>`;
}

export function pintarPantallaContrataciones(contenedor) {
  const usuario = obtenerUsuarioActual();
  const esCanguro = usuario.rol === ROLES.CANGURO;
  const contrataciones = obtenerContratacionesDeUsuario(usuario.id);
  const { pendientes, proximas, anteriores } = separarEnSecciones(contrataciones);

  const contenido = contrataciones.length
    ? `
      ${crearHtmlSeccion(t(esCanguro ? 'contrataciones.porContestar' : 'contrataciones.esperandoRespuesta'), pendientes, usuario.id)}
      ${crearHtmlSeccion(t('contrataciones.proximas'), proximas, usuario.id)}
      ${crearHtmlSeccion(t('contrataciones.anteriores'), anteriores, usuario.id)}`
    : `
      <div class="estado-vacio">
        <div class="estado-vacio__emoji">📅</div>
        <p>${t(esCanguro ? 'contrataciones.vacioCanguro' : 'contrataciones.vacioFamilia')}</p>
        ${esCanguro ? '' : `<br><a href="#/busqueda" class="boton boton--principal boton--pequeno">${t('chats.vacio.boton')}</a>`}
      </div>`;

  contenedor.innerHTML = `
    <section class="pantalla pantalla-contrataciones">
      <header class="cabecera-pantalla">
        <a href="#/perfil" id="botonVolverPerfil" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t('contrataciones.titulo')}</h1>
      </header>
      <div id="listaContrataciones">${contenido}</div>
      <p class="aviso-dinero">💶 ${t('contratar.avisoDinero')}</p>
    </section>`;

  activarTarjetasContratacion(
    contenedor.querySelector('#listaContrataciones'),
    contrataciones,
    usuario.id,
    () => pintarPantallaContrataciones(contenedor),
  );

  // Las respuestas que se ven aquí ya no cuentan como nuevas
  marcarReservasComoVistas(usuario.id);
  actualizarNumerosAvisos();
}

/** Pinta "Mis reservas" y la pone al día cuando llega una petición o respuesta */
export function pintarPantallaContratacionesEnDirecto(contenedor) {
  pintarPantallaContrataciones(contenedor);
  const alHaberNovedades = ({ detail }) => {
    if (detail.tipo === TIPOS_NOVEDAD.CONTRATACION) pintarPantallaContrataciones(contenedor);
  };
  window.addEventListener(EVENTO_NOVEDADES, alHaberNovedades);
  return () => window.removeEventListener(EVENTO_NOVEDADES, alHaberNovedades);
}
