/* =========================================================
   BLOQUEOS (tabla "bloqueos" de Supabase)
   Si una persona bloquea a otra:
   - ninguna de las dos puede escribir a la otra ni pedirle una contratación
     (lo impide Supabase)
   - dejan de verse en la búsqueda y en los chats (lo hace la web)
   Solo quien bloquea puede desbloquear (desde Ajustes).
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';

/* ---------- Copia en memoria de los bloqueos que me afectan ---------- */

let bloqueosCargados = []; // [{ bloqueadorId, bloqueadoId }]

export async function cargarBloqueos() {
  const filas = comprobarRespuesta(await supabase.from('bloqueos').select('bloqueador_id, bloqueado_id'));
  bloqueosCargados = filas.map((fila) => ({ bloqueadorId: fila.bloqueador_id, bloqueadoId: fila.bloqueado_id }));
}

/** ¿Alguna de las dos ha bloqueado a la otra? */
export function hayBloqueoEntre(usuarioIdA, usuarioIdB) {
  return bloqueosCargados.some(
    ({ bloqueadorId, bloqueadoId }) =>
      (bloqueadorId === usuarioIdA && bloqueadoId === usuarioIdB)
      || (bloqueadorId === usuarioIdB && bloqueadoId === usuarioIdA),
  );
}

/** Ids de las personas que YO he bloqueado */
export function obtenerIdsBloqueadosPor(usuarioId) {
  return bloqueosCargados
    .filter((bloqueo) => bloqueo.bloqueadorId === usuarioId)
    .map((bloqueo) => bloqueo.bloqueadoId);
}

/* ---------- Guardar ---------- */

export async function bloquearUsuario(miId, otroId) {
  comprobarRespuesta(await supabase
    .from('bloqueos')
    .upsert({ bloqueador_id: miId, bloqueado_id: otroId }, { ignoreDuplicates: true }));
  if (!hayBloqueoEntre(miId, otroId)) {
    bloqueosCargados = [...bloqueosCargados, { bloqueadorId: miId, bloqueadoId: otroId }];
  }
}

export async function desbloquearUsuario(miId, otroId) {
  comprobarRespuesta(await supabase
    .from('bloqueos')
    .delete()
    .eq('bloqueador_id', miId)
    .eq('bloqueado_id', otroId));
  bloqueosCargados = bloqueosCargados.filter(
    (bloqueo) => !(bloqueo.bloqueadorId === miId && bloqueo.bloqueadoId === otroId),
  );
}
