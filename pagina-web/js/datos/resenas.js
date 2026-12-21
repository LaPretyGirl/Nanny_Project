/* =========================================================
   RESEÑAS
   Cada persona puede dejar UNA reseña por canguro
   (si vuelve a escribir, se actualiza la anterior).

   Forma: { id, canguroId, autorId, puntuacion (1-5), texto, fecha, esEjemplo }
   ========================================================= */

import { leerDato, guardarDato, generarId, CLAVES } from './almacenamiento.js';

export function obtenerResenas() {
  return leerDato(CLAVES.RESENAS, []);
}

function guardarResenas(resenas) {
  guardarDato(CLAVES.RESENAS, resenas);
}

/** Reseñas de una canguro, de la más nueva a la más antigua */
export function obtenerResenasDeCanguro(canguroId) {
  return obtenerResenas()
    .filter((resena) => resena.canguroId === canguroId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function obtenerResenaDeAutor(canguroId, autorId) {
  return obtenerResenas().find(
    (resena) => resena.canguroId === canguroId && resena.autorId === autorId,
  ) ?? null;
}

/** Crea la reseña, o la actualiza si esa persona ya había escrito una */
export function guardarResena({ canguroId, autorId, puntuacion, texto }) {
  const otrasResenas = obtenerResenas().filter(
    (resena) => !(resena.canguroId === canguroId && resena.autorId === autorId),
  );
  const resena = {
    id: generarId('res'),
    canguroId,
    autorId,
    puntuacion,
    texto: texto.trim(),
    fecha: new Date().toISOString(),
  };
  guardarResenas([...otrasResenas, resena]);
  return resena;
}

/** { media: 4.6, total: 12 } — media es null si no hay reseñas */
export function calcularResumenPuntuacion(canguroId) {
  const resenas = obtenerResenasDeCanguro(canguroId);
  if (resenas.length === 0) {
    return { media: null, total: 0 };
  }
  const suma = resenas.reduce((total, resena) => total + resena.puntuacion, 0);
  return { media: suma / resenas.length, total: resenas.length };
}

export function eliminarResenasDeUsuario(usuarioId) {
  guardarResenas(
    obtenerResenas().filter((resena) => resena.autorId !== usuarioId && resena.canguroId !== usuarioId),
  );
}

export function anadirResenas(nuevasResenas) {
  guardarResenas([...obtenerResenas(), ...nuevasResenas]);
}

export function eliminarResenasDeEjemplo() {
  guardarResenas(obtenerResenas().filter((resena) => !resena.esEjemplo));
}
