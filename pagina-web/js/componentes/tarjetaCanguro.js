/* =========================================================
   TARJETA DE CANGURO
   Cada resultado en la pantalla de búsqueda.
   Al pulsarla se abre su perfil completo.
   ========================================================= */

import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlEstrellas } from './estrellas.js';
import { crearHtmlEtiquetas } from './grupoChips.js';
import { crearHtmlInsigniaCertificado } from './insigniaCertificado.js';
import { crearHtmlBotonFavorito } from './botonFavorito.js';
import { escaparHtml, formatearPrecio } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';
import { PUEBLOS_MENORCA, OPCIONES_DISPONIBILIDAD, VEHICULOS, obtenerTexto } from '../datos/constantes.js';

const MAXIMO_ETIQUETAS_DISPONIBILIDAD = 3;

/** resultado = { canguro, media, total, precio } (viene de buscarCanguros) */
export function crearHtmlTarjetaCanguro({ canguro, media, total, precio }) {
  const zonas = (canguro.zonas ?? []).map((id) => obtenerTexto(PUEBLOS_MENORCA, id)).join(', ');
  const disponibilidad = (canguro.disponibilidad ?? [])
    .slice(0, MAXIMO_ETIQUETAS_DISPONIBILIDAD)
    .map((id) => obtenerTexto(OPCIONES_DISPONIBILIDAD, id));
  const vehiculos = (canguro.vehiculos ?? []).map((id) => obtenerTexto(VEHICULOS, id));

  return `
    <div class="tarjeta-canguro-envoltorio">
    <a href="#/canguro/${encodeURIComponent(canguro.id)}" class="tarjeta-canguro">
      ${crearHtmlAvatar(canguro, 'mediano')}
      <div class="tarjeta-canguro__info">
        <div class="tarjeta-canguro__cabecera">
          <span class="tarjeta-canguro__nombre">${escaparHtml(canguro.nombre)}${canguro.edad ? `, ${escaparHtml(canguro.edad)}` : ''}</span>
          ${precio !== null
            ? `<span class="tarjeta-canguro__precio"><small>${t('tarjetaCanguro.desde')}</small> ${formatearPrecio(precio)}/h</span>`
            : `<span class="tarjeta-canguro__precio"><small>${t('tarjetaCanguro.precioConsultar')}</small></span>`}
        </div>
        ${crearHtmlEstrellas(media, total)}
        <span class="tarjeta-canguro__datos">📍 ${escaparHtml(zonas || t('tarjetaCanguro.zonasSinIndicar'))}</span>
        <div class="tarjeta-canguro__etiquetas">
          ${crearHtmlInsigniaCertificado(canguro)}
          ${crearHtmlEtiquetas(disponibilidad)}
          ${crearHtmlEtiquetas(vehiculos, 'melocoton')}
          ${canguro.esEjemplo ? crearHtmlEtiquetas([t('comun.ejemplo')], 'mantequilla') : ''}
        </div>
      </div>
    </a>
    ${crearHtmlBotonFavorito(canguro.id, 'boton-favorito--tarjeta')}
    </div>`;
}
