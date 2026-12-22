/* =========================================================
   EDADES DE LOS NIÑOS
   Se guardan como texto: "1, 10" (0 = menos de un año). La función
   preparar_contratacion_nueva de Supabase espera este formato.
   ========================================================= */

import { obtenerLocaleActual, contarConPlural, t } from '../idiomas/idiomas.js';

export const EDAD_MAXIMA_NINO = 17;
const FORMATO_EDADES = /^\d{1,2}(, \d{1,2})*$/;

/** "1, 10" → [1, 10]. También entiende textos antiguos ("3 y 6 años", "8 meses") y descarta negativos */
export function leerEdades(texto = '') {
  return (String(texto ?? '')
    .replace(/\d+\s*mes\w*/gi, '0')
    .replace(/(^|[\s,;])-\s*\d+/g, '$1')
    .match(/\d+/g) ?? [])
    .map(Number)
    .filter((edad) => edad <= EDAD_MAXIMA_NINO);
}

export function escribirEdades(edades) {
  return edades.join(', ');
}

/** 0 → "menos de 1 año", 1 → "1 año", 10 → "10 años" */
export function formatearEdad(edad) {
  return edad === 0 ? t('ninos.menosDeUno') : contarConPlural(edad, 'plural.anos');
}

/** [1, 10] → "1 año y 10 años" */
export function formatearListaEdades(edades) {
  return new Intl.ListFormat(obtenerLocaleActual(), { type: 'conjunction' }).format(edades.map(formatearEdad));
}

/** "1, 10" → "1 año y 10 años"; un texto antiguo se deja como está (sin escapar) */
export function formatearEdades(texto = '') {
  return FORMATO_EDADES.test(texto) ? formatearListaEdades(leerEdades(texto)) : texto;
}
