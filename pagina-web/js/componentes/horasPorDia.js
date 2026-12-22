/* =========================================================
   HORAS DE CADA DÍA (al pedir canguro)
   Lo normal: unas mismas horas (Desde / Hasta) para todos los días.
   Con dos días o más sale la casilla "Horas distintas cada día",
   que enseña una fila por día, ya rellena con las horas comunes.
   ========================================================= */

import { formatearDiaCorto } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';

export function crearHtmlHorasPorDia() {
  return `
    <label class="casilla-condiciones__fila" id="filaHorasDistintas" hidden>
      <input type="checkbox" id="campoHorasDistintas">
      <span>${t('contratar.horasDistintas')}</span>
    </label>
    <div class="formulario__fila" id="horasComunes">
      <label class="campo">
        <span class="campo__etiqueta">${t('contratar.desde')}</span>
        <input class="campo__entrada" type="time" id="campoHoraInicio">
      </label>
      <label class="campo">
        <span class="campo__etiqueta">${t('contratar.hasta')}</span>
        <input class="campo__entrada" type="time" id="campoHoraFin">
      </label>
    </div>
    <div class="horas-por-dia" id="horasPorDia" hidden></div>`;
}

function crearHtmlFila(fecha, [horaInicio, horaFin]) {
  const dia = formatearDiaCorto(fecha);
  const campo = (cual, valor, etiqueta) => `
    <label class="campo">
      <span class="campo__etiqueta">${etiqueta}</span>
      <input class="campo__entrada" type="time" id="hora-${cual}-${fecha}" data-hora="${cual}" value="${valor}" aria-label="${dia}: ${etiqueta}">
    </label>`;
  return `
    <div class="horas-por-dia__fila" data-fecha="${fecha}">
      <strong>${dia}</strong>
      <div class="formulario__fila">${campo('inicio', horaInicio, t('contratar.desde'))}${campo('fin', horaFin, t('contratar.hasta'))}</div>
    </div>`;
}

/** alCambiar(): al marcar o desmarcar la casilla (escribir una hora ya lanza "input" en el formulario) */
export function activarHorasPorDia(contenedor, alCambiar = () => {}) {
  const buscar = (selector) => contenedor.querySelector(selector);
  const casilla = buscar('#campoHorasDistintas');
  const comunes = [buscar('#campoHoraInicio'), buscar('#campoHoraFin')];
  const lista = buscar('#horasPorDia');
  /** fecha → [inicio, fin] escritos, para no perderlos al tocar otros días */
  const escritas = new Map();
  let dias = [];

  const hayDistintas = () => casilla.checked && dias.length > 1;
  const pintar = () => {
    buscar('#filaHorasDistintas').hidden = dias.length < 2;
    buscar('#horasComunes').hidden = hayDistintas();
    lista.hidden = !hayDistintas();
    lista.innerHTML = hayDistintas()
      ? dias.map((fecha) => crearHtmlFila(fecha, escritas.get(fecha) ?? comunes.map((entrada) => entrada.value))).join('')
      : '';
  };

  // "input" y no "change": así las filas ya están pintadas cuando el formulario recibe el suyo y calcula el precio
  casilla.addEventListener('input', () => {
    pintar();
    alCambiar();
  });
  lista.addEventListener('input', (evento) => {
    const fila = evento.target.closest('[data-fecha]');
    escritas.set(fila.dataset.fecha, [...fila.querySelectorAll('input')].map((entrada) => entrada.value));
  });

  return {
    ponerDias(diasNuevos) {
      dias = diasNuevos;
      pintar();
    },
    /** Un elemento por día: { fecha, horaInicio, horaFin, entradas: [desde, hasta] } */
    obtenerHorario() {
      return dias.map((fecha) => {
        const entradas = hayDistintas() ? [...lista.querySelectorAll(`[data-fecha="${fecha}"] input`)] : comunes;
        return { fecha, horaInicio: entradas[0].value, horaFin: entradas[1].value, entradas };
      });
    },
    /** Las casillas de hora que se ven ahora, por parejas [desde, hasta] */
    obtenerEntradas() {
      return hayDistintas()
        ? [...lista.querySelectorAll('[data-fecha]')].map((fila) => [...fila.querySelectorAll('input')])
        : [comunes];
    },
  };
}
