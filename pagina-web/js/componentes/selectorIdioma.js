/* =========================================================
   SELECTOR DE IDIOMA
   Fila de banderitas. Al pulsar una, cambia el idioma de la app.
   Uso: poner crearHtmlSelectorIdioma() en el HTML y después
   llamar a activarSelectorIdioma(contenedor).
   ========================================================= */

import { IDIOMAS_APP, obtenerIdiomaActual, cambiarIdioma, t } from '../idiomas/idiomas.js';
import { BANDERAS } from './banderas.js';

export function crearHtmlSelectorIdioma() {
  const idiomaActual = obtenerIdiomaActual();
  const botones = IDIOMAS_APP.map((idioma) => {
    const estaActivo = idioma.id === idiomaActual;
    return `
      <button type="button" class="selector-idioma__boton ${estaActivo ? 'selector-idioma__boton--activo' : ''}"
              data-idioma="${idioma.id}" title="${idioma.nombre}" aria-label="${idioma.nombre}" aria-pressed="${estaActivo}">
        <span class="bandera">${BANDERAS[idioma.id]}</span>
        <span>${idioma.id.toUpperCase()}</span>
      </button>`;
  }).join('');

  return `
    <div class="selector-idioma" id="selectorIdioma" role="group" aria-label="${t('idioma.elegir')}">
      ${botones}
    </div>`;
}

export function activarSelectorIdioma(contenedor) {
  contenedor.querySelector('#selectorIdioma')?.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-idioma]');
    if (boton) {
      cambiarIdioma(boton.dataset.idioma);
    }
  });
}
