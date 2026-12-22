/* =========================================================
   CUÁNTOS AVISOS HAY (los numeritos de la barra)
   - chats:    mensajes sin leer (sin contar chats con bloqueo)
   - reservas: canguro → peticiones por contestar
               familia → respuestas nuevas de canguros
   - ajustes:  certificados por revisar (solo quien administra)
   ========================================================= */

import { obtenerChatsDeUsuario, contarSinLeerDelChat } from '../datos/chats.js';
import { contarSolicitudesPendientes, contarRespuestasNuevas } from '../datos/contrataciones.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { obtenerCertificadosPendientes } from '../datos/administracion.js';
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

/** { chats, reservas, ajustes, total } */
export function contarAvisos(usuario) {
  if (!usuario) return { chats: 0, reservas: 0, ajustes: 0, total: 0 };
  const chats = contarMensajesSinLeer(usuario.id);
  const reservas = contarNovedadesReservas(usuario);
  const ajustes = obtenerCertificadosPendientes(usuario.id).length;
  return { chats, reservas, ajustes, total: chats + reservas + ajustes };
}
