/* =========================================================
   AVISOS EN DIRECTO
   Mientras hay sesión, escucha en Supabase:
   - mensajes nuevos en mis chats
   - peticiones de canguro nuevas o que cambian de estado
   (Supabase solo envía lo que cada persona puede ver.)

   Cuando llega algo, actualiza las copias en memoria y lanza el
   evento EVENTO_NOVEDADES en window, para que la barra y las
   pantallas abiertas se repinten:
     window.addEventListener(EVENTO_NOVEDADES, (e) => e.detail.tipo / e.detail.chatId)
   ========================================================= */

import { supabase } from './conexionSupabase.js';
import { anadirMensajeRecibido, aplicarMensajeCambiado, cargarChats } from './chats.js';
import { aplicarContratacionRecibida } from './contrataciones.js';

export const EVENTO_NOVEDADES = 'cangurNovedades';
export const TIPOS_NOVEDAD = { MENSAJE: 'mensaje', CONTRATACION: 'contratacion' };

let canalAvisos = null;
let usuarioEscuchado = null;

function avisarDeNovedad(detalle) {
  window.dispatchEvent(new CustomEvent(EVENTO_NOVEDADES, { detail: detalle }));
}

/** Empieza a escuchar (si ya escuchaba para esta persona, no hace nada) */
export function empezarAvisosEnDirecto(usuarioId) {
  if (usuarioEscuchado === usuarioId) {
    return;
  }
  pararAvisosEnDirecto();
  usuarioEscuchado = usuarioId;

  canalAvisos = supabase
    .channel(`avisos-${usuarioId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' }, async ({ new: fila }) => {
      const resultado = anadirMensajeRecibido(fila);
      if (resultado === 'chatDesconocido') {
        await cargarChats(); // alguien me ha escrito por primera vez
      }
      if (resultado !== 'repetido') {
        avisarDeNovedad({ tipo: TIPOS_NOVEDAD.MENSAJE, chatId: fila.chat_id, autorId: fila.autor_id });
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'mensajes' }, ({ new: fila }) => {
      aplicarMensajeCambiado(fila);
      avisarDeNovedad({ tipo: TIPOS_NOVEDAD.MENSAJE, chatId: fila.chat_id, autorId: fila.autor_id });
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'contrataciones' }, ({ new: fila }) => {
      if (fila?.id) {
        aplicarContratacionRecibida(fila);
        avisarDeNovedad({ tipo: TIPOS_NOVEDAD.CONTRATACION, contratacionId: fila.id });
      }
    })
    .subscribe();
}

export function pararAvisosEnDirecto() {
  if (canalAvisos) {
    supabase.removeChannel(canalAvisos);
  }
  canalAvisos = null;
  usuarioEscuchado = null;
}
