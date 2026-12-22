/* =========================================================
   FAVORITOS (tabla "favoritos" de Supabase)
   Canguros guardadas con el corazón ❤️. Son privados:
   nadie más sabe a quién has guardado.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';

/* ---------- Copia en memoria de mis favoritas ---------- */

let idsFavoritas = new Set();

export async function cargarFavoritos() {
  const filas = comprobarRespuesta(await supabase.from('favoritos').select('canguro_id'));
  idsFavoritas = new Set(filas.map((fila) => fila.canguro_id));
}

export function esFavorita(canguroId) {
  return idsFavoritas.has(canguroId);
}

export function contarFavoritas() {
  return idsFavoritas.size;
}

/* ---------- Guardar ---------- */

/** Pone o quita el corazón. Devuelve true si ahora es favorita */
export async function alternarFavorita(usuarioId, canguroId) {
  if (esFavorita(canguroId)) {
    comprobarRespuesta(await supabase.from('favoritos').delete()
      .eq('usuario_id', usuarioId).eq('canguro_id', canguroId));
    idsFavoritas.delete(canguroId);
    return false;
  }
  comprobarRespuesta(await supabase.from('favoritos')
    .upsert({ usuario_id: usuarioId, canguro_id: canguroId }, { ignoreDuplicates: true }));
  idsFavoritas.add(canguroId);
  return true;
}
