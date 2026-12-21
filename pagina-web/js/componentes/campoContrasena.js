/* =========================================================
   CAMPO DE CONTRASEÑA
   Campo con un botón de "ojo" para ver lo que se escribe.
   Uso: crearHtmlCampoContrasena({...}) en el HTML y después
   activarCamposContrasena(contenedor).
   ========================================================= */

import { ICONOS } from './iconos.js';
import { t } from '../idiomas/idiomas.js';

/**
 * @param {object} opciones
 * @param {string} opciones.id            id del input (ej: 'campoContrasena')
 * @param {string} opciones.etiqueta      texto encima del campo
 * @param {string} opciones.ayuda         texto pequeño debajo (opcional)
 * @param {string} opciones.autocompletar 'new-password' (registro) o 'current-password' (inicio de sesión)
 */
export function crearHtmlCampoContrasena({ id, etiqueta, ayuda = '', autocompletar = 'current-password' }) {
  return `
    <div class="campo">
      <label class="campo__etiqueta" for="${id}">${etiqueta}</label>
      <div class="campo-contrasena">
        <input class="campo__entrada" type="password" id="${id}" name="contrasena" autocomplete="${autocompletar}">
        <button type="button" class="campo-contrasena__boton" data-accion="mostrarContrasena"
                aria-controls="${id}" aria-pressed="false" aria-label="${t('contrasena.mostrar')}" title="${t('contrasena.mostrar')}">
          ${ICONOS.ojo}
        </button>
      </div>
      ${ayuda ? `<span class="campo__ayuda">${ayuda}</span>` : ''}
    </div>`;
}

/** Hace que el botón del ojo muestre / oculte la contraseña */
export function activarCamposContrasena(contenedor) {
  contenedor.addEventListener('click', (evento) => {
    const botonOjo = evento.target.closest('[data-accion="mostrarContrasena"]');
    if (!botonOjo) {
      return;
    }
    const campoContrasena = contenedor.querySelector(`#${botonOjo.getAttribute('aria-controls')}`);
    const seVe = campoContrasena.type === 'text';
    const textoBoton = t(seVe ? 'contrasena.mostrar' : 'contrasena.ocultar');

    campoContrasena.type = seVe ? 'password' : 'text';
    botonOjo.innerHTML = seVe ? ICONOS.ojo : ICONOS.ojoTachado;
    botonOjo.setAttribute('aria-pressed', String(!seVe));
    botonOjo.setAttribute('aria-label', textoBoton);
    botonOjo.title = textoBoton;
    campoContrasena.focus();
  });
}
