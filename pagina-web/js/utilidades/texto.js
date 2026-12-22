/* =========================================================
   UTILIDADES DE TEXTO
   Escapar HTML, iniciales, fechas, números y precios.
   Fechas y números salen con el formato del idioma elegido.
   ========================================================= */

import { obtenerLocaleActual } from '../idiomas/idiomas.js';

/**
 * Convierte texto escrito por usuarios en texto seguro para meter en HTML.
 * Usar SIEMPRE que se pinte algo que ha escrito una persona.
 */
export function escaparHtml(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** "Marta Pons" → "MP" */
export function obtenerIniciales(nombre = '') {
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palabra) => palabra[0]?.toUpperCase() ?? '')
    .join('');
  return iniciales || '?';
}

/** 4.666 → "4,7" (con 1 decimal como máximo, en el formato del idioma) */
export function formatearNumero(numero, decimales = 1) {
  return Number(numero).toLocaleString(obtenerLocaleActual(), { maximumFractionDigits: decimales });
}

/** 10 → "10 €", 9.5 → "9,5 €" */
export function formatearPrecio(euros) {
  return `${formatearNumero(euros, 2)} €`;
}

/** 37.5 → "37,50 €", 30 → "30 €" (para totales) */
export function formatearImporte(euros) {
  const decimales = Number.isInteger(euros) ? 0 : 2;
  return `${euros.toLocaleString(obtenerLocaleActual(), { minimumFractionDigits: decimales, maximumFractionDigits: decimales })} €`;
}

/** "2026-12-21T..." → "21 dic 2026" */
export function formatearFechaCorta(fechaIso) {
  return new Date(fechaIso).toLocaleDateString(obtenerLocaleActual(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Hoy → "18:42"; otro día → "21 dic" */
export function formatearHoraMensaje(fechaIso) {
  const fecha = new Date(fechaIso);
  const esHoy = fecha.toDateString() === new Date().toDateString();
  if (esHoy) {
    return fecha.toLocaleTimeString(obtenerLocaleActual(), { hour: '2-digit', minute: '2-digit' });
  }
  return fecha.toLocaleDateString(obtenerLocaleActual(), { day: 'numeric', month: 'short' });
}


/**
 * Saca un nombre provisional del email, para no empezar con el perfil vacío.
 * "marta.pons92@gmail.com" → "Marta Pons". Se puede cambiar en el paso 2.
 */
export function crearNombreDesdeEmail(email = '') {
  return email
    .split('@')[0]
    .replace(/[0-9]+/g, ' ')
    .split(/[\s._+-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase() + palabra.slice(1).toLowerCase())
    .join(' ');
}

/** "2026-12-24" → "jue, 24 dic 2026" (en el idioma elegido) */
export function formatearDiaSemana(fechaSinHora) {
  return new Date(`${fechaSinHora}T00:00`).toLocaleDateString(obtenerLocaleActual(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Fecha de hoy en formato "2026-12-24" (hora del móvil), para el mínimo de un <input type="date"> */
export function obtenerFechaDeHoy() {
  return convertirEnFechaDeCampo(new Date());
}

/** Date → "2026-12-24" (día local, sin líos de zona horaria) */
export function convertirEnFechaDeCampo(fecha) {
  const dosCifras = (numero) => String(numero).padStart(2, '0');
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

/** "2026-12-24" → "jue 24 dic" (sin puntos ni comas, para listas de días) */
export function formatearDiaCorto(fechaSinHora) {
  const fecha = new Date(`${fechaSinHora}T00:00`);
  const parte = (opciones) => fecha.toLocaleDateString(obtenerLocaleActual(), opciones).replace(/^de\s|^d’|[.,]/g, '');
  return `${parte({ weekday: 'short' })} ${fecha.getDate()} ${parte({ month: 'short' })}`;
}
