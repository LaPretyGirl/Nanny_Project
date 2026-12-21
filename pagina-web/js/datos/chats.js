/* =========================================================
   CHATS
   Conversaciones entre dos personas.

   Forma: { id, participantes: [usuarioIdA, usuarioIdB],
            mensajes: [{ autorId, texto, fecha }] }
   ========================================================= */

import { leerDato, guardarDato, generarId, CLAVES } from './almacenamiento.js';
import { obtenerUsuarioPorId } from './usuarios.js';

export function obtenerChats() {
  return leerDato(CLAVES.CHATS, []);
}

function guardarChats(chats) {
  guardarDato(CLAVES.CHATS, chats);
}

export function obtenerChatPorId(chatId) {
  return obtenerChats().find((chat) => chat.id === chatId) ?? null;
}

/** Chats de una persona, con el más reciente arriba */
export function obtenerChatsDeUsuario(usuarioId) {
  const fechaUltimoMensaje = (chat) => chat.mensajes.at(-1)?.fecha ?? chat.fechaCreacion;
  return obtenerChats()
    .filter((chat) => chat.participantes.includes(usuarioId))
    .sort((a, b) => fechaUltimoMensaje(b).localeCompare(fechaUltimoMensaje(a)));
}

/** Devuelve el chat entre dos personas; si no existe, lo crea */
export function obtenerOCrearChatEntre(usuarioIdA, usuarioIdB) {
  const chatExistente = obtenerChats().find(
    (chat) => chat.participantes.includes(usuarioIdA) && chat.participantes.includes(usuarioIdB),
  );
  if (chatExistente) {
    return chatExistente;
  }
  const chatNuevo = {
    id: generarId('chat'),
    participantes: [usuarioIdA, usuarioIdB],
    mensajes: [],
    fechaCreacion: new Date().toISOString(),
  };
  guardarChats([...obtenerChats(), chatNuevo]);
  return chatNuevo;
}

export function enviarMensaje(chatId, autorId, texto) {
  const mensaje = { autorId, texto: texto.trim(), fecha: new Date().toISOString() };
  const chats = obtenerChats().map((chat) =>
    chat.id === chatId ? { ...chat, mensajes: [...chat.mensajes, mensaje] } : chat,
  );
  guardarChats(chats);
  return mensaje;
}

/** La otra persona del chat (no la que está mirando) */
export function obtenerOtroParticipante(chat, usuarioId) {
  const otroId = chat.participantes.find((id) => id !== usuarioId);
  return obtenerUsuarioPorId(otroId);
}

export function eliminarChatsDeUsuario(usuarioId) {
  guardarChats(obtenerChats().filter((chat) => !chat.participantes.includes(usuarioId)));
}

/**
 * Los perfiles de ejemplo no son personas reales: para que el chat
 * no se quede mudo al probarlo, contestan una vez con un mensaje automático.
 */
export function responderSiEsPerfilDeEjemplo(chatId, usuarioActualId) {
  const chat = obtenerChatPorId(chatId);
  const otraPersona = chat && obtenerOtroParticipante(chat, usuarioActualId);
  const yaHaRespondido = chat?.mensajes.some((mensaje) => mensaje.autorId === otraPersona?.id);
  if (!otraPersona?.esEjemplo || yaHaRespondido) {
    return null;
  }
  return enviarMensaje(
    chatId,
    otraPersona.id,
    `¡Hola! Soy ${otraPersona.nombre} 😊 Gracias por escribirme. ` +
      '(Este es un perfil de ejemplo: con personas reales aquí te contestarían de verdad.)',
  );
}
