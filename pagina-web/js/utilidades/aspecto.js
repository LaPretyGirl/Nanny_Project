/* =========================================================
   ASPECTO: tema (claro / oscuro / como el móvil) y tamaño de letra
   Se guarda en este navegador. Los colores del tema oscuro
   están en css/temaOscuro.css.

   index.html también lo aplica con un script muy corto, antes de
   pintar nada, para que no haya un destello claro al abrir.
   ========================================================= */

import { leerDato, guardarDato, CLAVES } from '../datos/almacenamiento.js';

export const TEMAS = ['claro', 'oscuro', 'auto'];
export const TAMANOS_LETRA = ['normal', 'grande', 'muyGrande'];

const COLOR_BARRA_MOVIL = { claro: '#6fcfbf', oscuro: '#2b211b' };
const movilEnOscuro = window.matchMedia('(prefers-color-scheme: dark)');

export function obtenerTema() {
  const tema = leerDato(CLAVES.TEMA, 'claro');
  return TEMAS.includes(tema) ? tema : 'claro';
}

export function obtenerTamanoLetra() {
  const tamano = leerDato(CLAVES.TAMANO_LETRA, 'normal');
  return TAMANOS_LETRA.includes(tamano) ? tamano : 'normal';
}

/** Pone el tema y la letra en <html>. Se llama al abrir y al cambiar algo */
export function aplicarAspecto() {
  const tema = obtenerTema();
  const temaVisible = tema === 'auto' ? (movilEnOscuro.matches ? 'oscuro' : 'claro') : tema;
  document.documentElement.dataset.tema = temaVisible;
  document.documentElement.dataset.letra = obtenerTamanoLetra();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLOR_BARRA_MOVIL[temaVisible]);
}

export function cambiarTema(tema) {
  guardarDato(CLAVES.TEMA, tema);
  aplicarAspecto();
}

export function cambiarTamanoLetra(tamano) {
  guardarDato(CLAVES.TAMANO_LETRA, tamano);
  aplicarAspecto();
}

// Con "como el móvil", si el móvil cambia de tema la web cambia sola
movilEnOscuro.addEventListener('change', aplicarAspecto);
