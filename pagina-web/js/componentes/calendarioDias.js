/* =========================================================
   CALENDARIO PARA ELEGIR UNO O VARIOS DÍAS
   Se tocan los días que hagan falta (tocar otra vez lo quita).
   Atajo: "de lunes a viernes de la semana que viene".
   ========================================================= */

import { obtenerLocaleActual, contarConPlural, t } from '../idiomas/idiomas.js';
import { convertirEnFechaDeCampo, formatearDiaCorto, obtenerFechaDeHoy } from '../utilidades/texto.js';

const MESES_HACIA_DELANTE = 6;
export const MAXIMO_DIAS = 31;

/** Lunes a viernes de la semana que viene */
function obtenerSemanaQueViene() {
  const hoy = new Date();
  const diasHastaElLunes = ((8 - hoy.getDay()) % 7) || 7;
  return [0, 1, 2, 3, 4].map((dia) => convertirEnFechaDeCampo(
    new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + diasHastaElLunes + dia),
  ));
}

export function crearHtmlCalendarioDias() {
  return `
    <div class="campo">
      <div class="calendario" id="calendarioDias" tabindex="-1" role="group" aria-label="${t('calendario.elige')}"></div>
    </div>`;
}

/** Devuelve { obtenerDias() }. alCambiar() se llama cada vez que cambian los días */
export function activarCalendarioDias(contenedor, alCambiar = () => {}) {
  const calendario = contenedor.querySelector('#calendarioDias');
  const elegidos = new Set();
  let mesesDesdeHoy = 0;

  const pintar = () => {
    const hoy = new Date();
    const hoyTexto = obtenerFechaDeHoy();
    const primero = new Date(hoy.getFullYear(), hoy.getMonth() + mesesDesdeHoy, 1);
    const huecos = (primero.getDay() + 6) % 7; // la semana empieza en lunes
    const diasDelMes = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate();
    const locale = obtenerLocaleActual();
    // 2024-01-01 fue lunes
    const inicialesDias = [1, 2, 3, 4, 5, 6, 7].map((dia) => new Date(2024, 0, dia).toLocaleDateString(locale, { weekday: 'short' }).replace('.', ''));
    const ordenados = [...elegidos].sort();

    calendario.innerHTML = `
      <div class="calendario__cabecera">
        <button type="button" class="boton-icono" data-mes="-1" aria-label="${t('calendario.mesAnterior')}" ${mesesDesdeHoy === 0 ? 'disabled' : ''}>‹</button>
        <strong>${primero.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
        <button type="button" class="boton-icono" data-mes="1" aria-label="${t('calendario.mesSiguiente')}" ${mesesDesdeHoy === MESES_HACIA_DELANTE ? 'disabled' : ''}>›</button>
      </div>
      <div class="calendario__dias">
        ${inicialesDias.map((dia) => `<span class="calendario__inicial" aria-hidden="true">${dia}</span>`).join('')}
        ${'<span></span>'.repeat(huecos)}
        ${Array.from({ length: diasDelMes }, (_, indice) => {
    const fecha = convertirEnFechaDeCampo(new Date(primero.getFullYear(), primero.getMonth(), indice + 1));
    return `<button type="button" class="calendario__dia ${fecha === hoyTexto ? 'calendario__dia--hoy' : ''}" data-dia="${fecha}"
              aria-pressed="${elegidos.has(fecha)}" aria-label="${formatearDiaCorto(fecha)}" ${fecha < hoyTexto ? 'disabled' : ''}>${indice + 1}</button>`;
  }).join('')}
      </div>
      <p class="calendario__resumen" aria-live="polite">${ordenados.length
    ? `<strong>${contarConPlural(ordenados.length, 'plural.dias')}:</strong> ${ordenados.map(formatearDiaCorto).join(' · ')}`
    : t('calendario.elige')}</p>
      <div class="calendario__atajos">
        <button type="button" class="boton boton--suave boton--pequeno" data-atajo="semana">${t('calendario.semana')}</button>
        ${ordenados.length ? `<button type="button" class="boton boton--secundario boton--pequeno" data-atajo="quitar">${t('calendario.quitar')}</button>` : ''}
      </div>`;
  };

  calendario.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;
    if (boton.dataset.mes) {
      mesesDesdeHoy += Number(boton.dataset.mes);
    } else if (boton.dataset.dia) {
      const { dia } = boton.dataset;
      if (elegidos.has(dia)) elegidos.delete(dia);
      else if (elegidos.size < MAXIMO_DIAS) elegidos.add(dia);
    } else if (boton.dataset.atajo === 'semana') {
      const semana = obtenerSemanaQueViene();
      semana.forEach((dia) => elegidos.add(dia));
      const lunes = new Date(`${semana[0]}T00:00`);
      const hoy = new Date();
      mesesDesdeHoy = (lunes.getFullYear() - hoy.getFullYear()) * 12 + lunes.getMonth() - hoy.getMonth();
    } else {
      elegidos.clear();
    }
    const enfocado = boton.dataset.dia;
    pintar();
    if (enfocado) calendario.querySelector(`[data-dia="${enfocado}"]`)?.focus({ preventScroll: true });
    if (!boton.dataset.mes) alCambiar();
  });

  pintar();
  return { obtenerDias: () => [...elegidos].sort() };
}
