/* =========================================================
   RESEÑAS (tabla "resenas" de Supabase)
   Cada persona puede dejar UNA reseña por canguro
   (si vuelve a escribir, se actualiza la anterior).

   Forma en la web: { id, canguroId, autorId, puntuacion (1-5), texto, fecha }
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';

function convertirFilaEnResena(fila) {
  return {
    id: fila.id,
    canguroId: fila.canguro_id,
    autorId: fila.autor_id,
    puntuacion: fila.puntuacion,
    texto: fila.texto,
    fecha: fila.fecha,
  };
}

/* ---------- Copia en memoria de las reseñas descargadas ---------- */

let resenasCargadas = [];

export async function cargarResenas() {
  const filas = comprobarRespuesta(await supabase.from('resenas').select('*'));
  resenasCargadas = filas.map(convertirFilaEnResena);
}

/** Reseñas de una canguro, de la más nueva a la más antigua */
export function obtenerResenasDeCanguro(canguroId) {
  return resenasCargadas
    .filter((resena) => resena.canguroId === canguroId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function obtenerResenaDeAutor(canguroId, autorId) {
  return resenasCargadas.find(
    (resena) => resena.canguroId === canguroId && resena.autorId === autorId,
  ) ?? null;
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

/* ---------- Guardar ---------- */

/** Crea la reseña, o la actualiza si esa persona ya había escrito una */
export async function guardarResena({ canguroId, autorId, puntuacion, texto }) {
  const fila = comprobarRespuesta(await supabase
    .from('resenas')
    .upsert(
      { canguro_id: canguroId, autor_id: autorId, puntuacion, texto: texto.trim(), fecha: new Date().toISOString() },
      { onConflict: 'canguro_id,autor_id' },
    )
    .select()
    .single());

  const resena = convertirFilaEnResena(fila);
  resenasCargadas = [
    ...resenasCargadas.filter((otra) => !(otra.canguroId === canguroId && otra.autorId === autorId)),
    resena,
  ];
  return resena;
}
