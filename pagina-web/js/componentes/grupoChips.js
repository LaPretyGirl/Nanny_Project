/* =========================================================
   GRUPO DE CHIPS
   Pastillas seleccionables. Por dentro son checkbox (varias
   opciones) o radio (una sola), así que FormData las lee solas.
   ========================================================= */

import { escaparHtml } from '../utilidades/texto.js';

/**
 * @param {object} opciones
 * @param {string} opciones.nombre        name de los inputs (lo que se lee con FormData)
 * @param {Array}  opciones.lista         [{ id, texto }]
 * @param {Array|string} opciones.seleccion  ids marcados (array) o id marcado (radio)
 * @param {'checkbox'|'radio'} opciones.tipo
 * @param {string} opciones.idContenedor  id del div, para encontrarlo fácil
 */
export function crearHtmlGrupoChips({ nombre, lista, seleccion = [], tipo = 'checkbox', idContenedor = '' }) {
  const seleccionados = Array.isArray(seleccion) ? seleccion : [seleccion];
  const chips = lista.map((opcion) => `
      <label class="chip">
        <input type="${tipo}" name="${nombre}" value="${escaparHtml(opcion.id)}"
               ${seleccionados.includes(opcion.id) ? 'checked' : ''}>
        <span>${escaparHtml(opcion.texto)}</span>
      </label>`).join('');
  return `<div class="grupo-chips" ${idContenedor ? `id="${idContenedor}"` : ''}>${chips}</div>`;
}

/** Etiquetas de solo lectura, ej: zonas de una canguro */
export function crearHtmlEtiquetas(textos, variante = '') {
  const clase = variante ? `etiqueta etiqueta--${variante}` : 'etiqueta';
  return textos.map((texto) => `<span class="${clase}">${escaparHtml(texto)}</span>`).join('');
}
