/* =========================================================
   SELECTOR DE NIÑOS
   Una fila por niño, con su edad en una lista (así no se pueden
   poner edades negativas ni imposibles; llega a personas adultas) y un botón para añadir más.
   Se usa al pedir canguro y en el perfil de la familia.
   ========================================================= */

import { EDAD_MAXIMA, MAYORIA_DE_EDAD, formatearEdad } from '../utilidades/edadesNinos.js';
import { limpiarErrorCampo } from './validacionCampos.js';
import { t } from '../idiomas/idiomas.js';

export const MAXIMO_NINOS = 10;

/** <option> de todas las edades. edadElegida: número o '' */
export function crearHtmlOpcionesEdad(edadElegida, textoVacio) {
  const opciones = Array.from({ length: EDAD_MAXIMA + 1 }, (_, edad) =>
    `<option value="${edad}" ${edadElegida !== '' && Number(edadElegida) === edad ? 'selected' : ''}>${formatearEdad(edad)}</option>`);
  return `<option value="">${textoVacio}</option>${opciones.join('')}`;
}

function crearHtmlFila(edad = '') {
  return `
    <div class="campo selector-ninos__fila">
      <span class="campo__etiqueta" data-numero-nino></span>
      <select class="campo__entrada" name="edadNino">${crearHtmlOpcionesEdad(edad, t('ninos.elegirEdad'))}</select>
      <button type="button" class="boton-icono" data-accion="quitarNino" aria-label="${t('ninos.quitar')}">✕</button>
    </div>`;
}

export function crearHtmlSelectorNinos(edades = []) {
  return `
    <div id="selectorNinos" class="selector-ninos">
      <div id="listaNinos" class="selector-ninos__lista">${(edades.length ? edades : ['']).map(crearHtmlFila).join('')}</div>
      <button type="button" id="botonAnadirNino" class="boton boton--suave boton--pequeno">+ ${t('ninos.anadir')}</button>
    </div>`;
}

/** alCambiar: se llama al añadir o quitar una fila (cambiar una edad ya lanza "input" en el formulario) */
export function activarSelectorNinos(contenedor, alCambiar = () => {}) {
  const selector = contenedor.querySelector('#selectorNinos');
  if (!selector) return;
  const lista = selector.querySelector('#listaNinos');

  const numerarFilas = () => {
    [...lista.children].forEach((fila, indice) => {
      const entrada = fila.querySelector('select');
      const esAdulto = Number(entrada.value) >= MAYORIA_DE_EDAD;
      const texto = t(esAdulto ? 'ninos.persona' : 'ninos.numero', { numero: indice + 1 });
      fila.querySelector('[data-numero-nino]').textContent = texto;
      entrada.setAttribute('aria-label', texto);
      entrada.id = `campoEdadNino${indice + 1}`;
      fila.querySelector('button').hidden = lista.children.length === 1;
    });
    selector.querySelector('#botonAnadirNino').hidden = lista.children.length >= MAXIMO_NINOS;
  };

  selector.querySelector('#botonAnadirNino').addEventListener('click', () => {
    lista.insertAdjacentHTML('beforeend', crearHtmlFila());
    numerarFilas();
    alCambiar();
  });
  lista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion="quitarNino"]');
    if (!boton) return;
    boton.closest('.selector-ninos__fila').remove();
    numerarFilas();
    alCambiar();
  });
  lista.addEventListener('change', ({ target }) => {
    limpiarErrorCampo(target);
    numerarFilas(); // "Niño 1" pasa a "Persona 1" si es alguien adulto
  });
  numerarFilas();
}

/** Edades elegidas, sin las filas vacías */
export function obtenerEdadesElegidas(contenedor) {
  return [...contenedor.querySelectorAll('[name="edadNino"]')]
    .filter((entrada) => entrada.value !== '')
    .map((entrada) => Number(entrada.value));
}
