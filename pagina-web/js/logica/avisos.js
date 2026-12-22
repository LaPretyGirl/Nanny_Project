/* =========================================================
   CUÁNTOS AVISOS HAY (los numeritos de la barra)
   - chats:    mensajes sin leer (sin contar chats con bloqueo)
   - reservas: canguro → peticiones por contestar
               familia → respuestas nuevas de canguros
   ========================================================= */

import { obtenerChatsDeUsuario, contarSinLeerDelChat } from '../datos/chats.js';
import { contarSolicitudesPendientes, contarRespuestasNuevas } from '../datos/contrataciones.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { ROLES } from '../datos/constantes.js';

export function contarMensajesSinLeer(usuarioId) {
  return obtenerChatsDeUsuario(usuarioId)
    .filter((chat) => !chat.participantes.some((id) => id !== usuarioId && hayBloqueoEntre(usuarioId, id)))
    .reduce((total, chat) => total + contarSinLeerDelChat(chat, usuarioId), 0);
}

export function contarNovedadesReservas(usuario) {
  return usuario.rol === ROLES.CANGURO
    ? contarSolicitudesPendientes(usuario.id)
    : contarRespuestasNuevas(usuario.id);
}

/** { chats, reservas, total } */
export function contarAvisos(usuario) {
  if (!usuario) return { chats: 0, reservas: 0, total: 0 };
  const chats = contarMensajesSinLeer(usuario.id);
  const reservas = contarNovedadesReservas(usuario);
  return { chats, reservas, total: chats + reservas };
}
