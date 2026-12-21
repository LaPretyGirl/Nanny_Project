/* =========================================================
   ESTRELLAS
   crearHtmlEstrellas: puntuación de solo lectura (★★★★☆ 4,2 · 12)
   crearHtmlSelectorEstrellas: para elegir de 1 a 5 en una reseña
   ========================================================= */

import { t } from '../idiomas/idiomas.js';
import { formatearNumero } from '../utilidades/texto.js';

export function crearHtmlEstrellas(media, total = null) {
  if (media === null || media === undefined) {
    return `<span class="estrellas"><span class="estrellas__texto">${t('estrellas.sinResenas')}</span></span>`;
  }
  const llenas = Math.round(media);
  const iconos = [1, 2, 3, 4, 5]
    .map((numero) => `<span class="${numero <= llenas ? '' : 'estrella--vacia'}">★</span>`)
    .join('');
  const mediaTexto = formatearNumero(media);
  const totalTexto = total !== null ? ` · ${total}` : '';

  return `
    <span class="estrellas" aria-label="${t('estrellas.ariaPuntuacion', { media: mediaTexto })}">
      <span class="estrellas__iconos">${iconos}</span>
      <span class="estrellas__texto">${mediaTexto}${totalTexto}</span>
    </span>`;
}

/**
 * Las estrellas se escriben de la 5 a la 1 y el CSS las da la vuelta:
 * así se puede colorear "la elegida y las anteriores" sin JavaScript.
 */
export function crearHtmlSelectorEstrellas(nombreCampo, puntuacionInicial = 0) {
  const estrellas = [5, 4, 3, 2, 1].map((numero) => `
      <input type="radio" id="${nombreCampo}${numero}" name="${nombreCampo}" value="${numero}"
             ${numero === puntuacionInicial ? 'checked' : ''}>
      <label for="${nombreCampo}${numero}" title="${t('estrellas.numeroDeCinco', { numero })}">★</label>`).join('');
  return `<div class="selector-estrellas" role="radiogroup" aria-label="${t('estrellas.puntuacion')}">${estrellas}</div>`;
}
