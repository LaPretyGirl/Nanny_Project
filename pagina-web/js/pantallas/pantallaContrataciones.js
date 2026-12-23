/* =========================================================
   PANTALLA: MIS RESERVAS (contrataciones)
   Pestaña "Reservas" de la barra. Tres apartados, con un botón cada uno:
   - espera:    por contestar (canguro) o esperando respuesta (familia)
   - aceptadas: aceptadas que todavía no se han hecho
   - hechas:    terminadas y, debajo, las canceladas o rechazadas
   #/contrataciones abre "espera"; #/contrataciones/hechas abre ese apartado.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  obtenerContratacionesDeUsuario, agruparPorPeticion, haTerminado, ESTADOS_CONTRATACION,
  marcarReservasComoVistas, obtenerReservasVistasHasta,
} from '../datos/contrataciones.js';
import { EVENTO_NOVEDADES, TIPOS_NOVEDAD } from '../datos/avisosEnDirecto.js';
import { actualizarNumerosAvisos } from '../componentes/barraNavegacion.js';
import { ROLES } from '../datos/constantes.js';
import {
  crearHtmlTarjetaContratacion, crearHtmlTarjetaVariosDias, activarTarjetasContratacion,
} from '../componentes/tarjetaContratacion.js';
import { crearHtmlTarjetaNotificaciones, activarTarjetaNotificaciones } from '../componentes/tarjetaNotificaciones.js';
import { t } from '../idiomas/idiomas.js';

const APARTADOS = ['espera', 'aceptadas', 'hechas'];

function repartirEnApartados(contrataciones) {
  const { PENDIENTE, ACEPTADA } = ESTADOS_CONTRATACION;
  const hechas = contrataciones.filter((una) => una.estado === ACEPTADA && haTerminado(una)).reverse();
  const espera = contrataciones.filter((una) => una.estado === PENDIENTE && !haTerminado(una));
  const aceptadas = contrataciones.filter((una) => una.estado === ACEPTADA && !haTerminado(una));
  const noHechas = contrataciones.filter((una) => ![...hechas, ...espera, ...aceptadas].includes(una)).reverse();
  return { espera, aceptadas, hechas, noHechas };
}

const crearHtmlLista = (contrataciones, miId) =>
  `<div class="lista-contrataciones">${contrataciones.map((una) => crearHtmlTarjetaContratacion(una, miId)).join('')}</div>`;

function crearHtmlVacio(apartado, esCanguro) {
  const conBuscar = apartado === 'espera' && !esCanguro;
  const clave = apartado === 'espera' ? `reservas.vacio.espera${esCanguro ? 'Canguro' : 'Familia'}` : `reservas.vacio.${apartado}`;
  return `
    <div class="estado-vacio">
      <div class="estado-vacio__emoji">📅</div>
      <p>${t(clave)}</p>
      ${conBuscar ? `<br><a href="#/busqueda" class="boton boton--principal boton--pequeno">${t('chats.vacio.boton')}</a>` : ''}
    </div>`;
}

function crearHtmlApartado(apartado, reparto, usuario) {
  const lista = reparto[apartado];
  if (apartado === 'espera' && lista.length) {
    // Varios días pedidos a la vez → una sola tarjeta
    return `<div class="lista-contrataciones">${agruparPorPeticion(lista).map((grupo) => (grupo.length > 1
      ? crearHtmlTarjetaVariosDias(grupo, usuario.id)
      : crearHtmlTarjetaContratacion(grupo[0], usuario.id))).join('')}</div>`;
  }
  const principal = lista.length ? crearHtmlLista(lista, usuario.id) : crearHtmlVacio(apartado, usuario.rol === ROLES.CANGURO);
  if (apartado !== 'hechas' || !reparto.noHechas.length) return principal;
  return `
    ${principal}
    <details class="reservas__no-hechas">
      <summary>${t('reservas.noHechas')} (${reparto.noHechas.length})</summary>
      ${crearHtmlLista(reparto.noHechas, usuario.id)}
    </details>`;
}

function pintarReservas(contenedor, estado) {
  const usuario = obtenerUsuarioActual();
  const contrataciones = obtenerContratacionesDeUsuario(usuario.id);
  const reparto = repartirEnApartados(contrataciones);
  const cuantas = { ...reparto, espera: agruparPorPeticion(reparto.espera) };
  // Respuestas que la familia aún no había visto al entrar → puntito en su apartado
  const esNueva = (una) => usuario.rol === ROLES.CLIENTE && una.fechaRespuesta && una.canceladaPor !== usuario.id
    && new Date(una.fechaRespuesta) > estado.vistoHasta;
  const novedades = { aceptadas: reparto.aceptadas.some(esNueva), hechas: reparto.noHechas.some(esNueva) };

  contenedor.innerHTML = `
    <section class="pantalla pantalla-contrataciones">
      <header class="cabecera-pantalla"><h1>${t('contrataciones.titulo')}</h1></header>
      <div class="pestanas__lista pestanas__lista--tres" role="tablist" id="apartadosReservas">
        ${APARTADOS.map((apartado) => `
          <button type="button" role="tab" class="pestanas__boton" data-apartado="${apartado}" aria-selected="${apartado === estado.apartado}">
            ${t(`reservas.${apartado}`)} (${cuantas[apartado].length})${novedades[apartado] && apartado !== estado.apartado ? '<i class="pestanas__punto"></i>' : ''}
          </button>`).join('')}
      </div>
      ${crearHtmlTarjetaNotificaciones()}
      <div id="listaContrataciones" role="tabpanel">${crearHtmlApartado(estado.apartado, reparto, usuario)}</div>
    </section>`;

  contenedor.querySelector('#apartadosReservas').addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-apartado]');
    if (!boton) return;
    estado.apartado = boton.dataset.apartado;
    pintarReservas(contenedor, estado);
  });
  activarTarjetaNotificaciones(contenedor, { soloInvitar: true });
  activarTarjetasContratacion(
    contenedor.querySelector('#listaContrataciones'),
    contrataciones,
    usuario.id,
    () => pintarReservas(contenedor, estado),
  );
  actualizarNumerosAvisos();
}

/** Pinta "Mis reservas" y la pone al día cuando llega una petición o respuesta */
export function pintarPantallaContratacionesEnDirecto(contenedor, apartado = 'espera') {
  const usuario = obtenerUsuarioActual();
  const estado = { apartado, vistoHasta: obtenerReservasVistasHasta(usuario.id) };
  marcarReservasComoVistas(usuario.id);
  pintarReservas(contenedor, estado);

  const alHaberNovedades = ({ detail }) => {
    if (detail.tipo !== TIPOS_NOVEDAD.CONTRATACION) return;
    marcarReservasComoVistas(usuario.id);
    pintarReservas(contenedor, estado);
  };
  window.addEventListener(EVENTO_NOVEDADES, alHaberNovedades);
  return () => window.removeEventListener(EVENTO_NOVEDADES, alHaberNovedades);
}
