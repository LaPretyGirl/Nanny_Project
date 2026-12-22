/* =========================================================
   SELECTOR DE ASPECTO (Ajustes)
   Tema y tamaño de letra. El cambio se ve al momento.
   ========================================================= */

import {
  TEMAS, TAMANOS_LETRA, obtenerTema, obtenerTamanoLetra, cambiarTema, cambiarTamanoLetra,
} from '../utilidades/aspecto.js';
import { t } from '../idiomas/idiomas.js';

const ICONOS_TEMA = { claro: '☀️', oscuro: '🌙', auto: '📱' };

function crearHtmlOpciones(nombre, opciones, elegida, crearDibujo) {
  return `
    <fieldset class="selector-aspecto">
      <legend>${t(`aspecto.${nombre}`)}</legend>
      <div class="selector-aspecto__opciones">
        ${opciones.map((opcion) => `
          <label class="selector-aspecto__opcion">
            <input type="radio" name="${nombre}" value="${opcion}" ${opcion === elegida ? 'checked' : ''}>
            <span>${crearDibujo(opcion)}<b>${t(`aspecto.${nombre}.${opcion}`)}</b></span>
          </label>`).join('')}
      </div>
    </fieldset>`;
}

export function crearHtmlSelectorAspecto() {
  return `
    <div class="tarjeta" id="selectorAspecto">
      ${crearHtmlOpciones('tema', TEMAS, obtenerTema(), (tema) => `<i aria-hidden="true">${ICONOS_TEMA[tema]}</i>`)}
      ${crearHtmlOpciones('letra', TAMANOS_LETRA, obtenerTamanoLetra(), (tamano) => `<i aria-hidden="true" class="letra-${tamano}">A</i>`)}
    </div>`;
}

export function activarSelectorAspecto(contenedor) {
  contenedor.querySelector('#selectorAspecto').addEventListener('change', ({ target }) => {
    (target.name === 'tema' ? cambiarTema : cambiarTamanoLetra)(target.value);
  });
}
