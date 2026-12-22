/* =========================================================
   CHATS (tablas "chats" y "mensajes" de Supabase)
   Conversaciones entre dos personas. Solo se descargan
   los chats de quien ha iniciado sesión.

   Forma en la web: { id, participantes: [usuarioIdA, usuarioIdB], fechaCreacion,
                      mensajes: [{ id, autorId, texto, fecha, eliminado }] }

   Mensajes sin leer: la tabla "chats_leidos" guarda hasta cuándo
   ha leído cada persona cada chat. Los mensajes nuevos llegan
   en directo con avisosEnDirecto.js.

   Borrar un mensaje lo quita para las dos personas (queda "Mensaje eliminado").
   Borrar un chat solo lo quita de MI lista: "borrado_hasta" en "chats_leidos".
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { obtenerUsuarioPorId } from './usuarios.js';

const CODIGO_ERROR_YA_EXISTE = '23505';

function convertirFilaEnMensaje(fila) {
  return { id: fila.id, autorId: fila.autor_id, texto: fila.texto, fecha: fila.fecha, eliminado: fila.eliminado ?? false };
}

function ordenarPorFecha(mensajes) {
  return [...mensajes].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function convertirFilaEnChat(fila) {
  return {
    id: fila.id,
    participantes: [fila.participante_a, fila.participante_b],
    fechaCreacion: fila.fecha_creacion,
    mensajes: ordenarPorFecha((fila.mensajes ?? []).map(convertirFilaEnMensaje)),
  };
}

/* ---------- Copia en memoria de mis chats ---------- */

let chatsCargados = [];
/** chatId → fecha (ISO) hasta la que he leído */
let leidoHastaPorChat = {};
/** chatId → fecha (ISO) hasta la que he borrado el chat de mi lista */
let borradoHastaPorChat = {};

function quitarMensajesBorrados(chat) {
  const borradoHasta = borradoHastaPorChat[chat.id];
  return borradoHasta
    ? { ...chat, mensajes: chat.mensajes.filter((mensaje) => new Date(mensaje.fecha) > new Date(borradoHasta)) }
    : chat;
}

export function vaciarChatsCargados() {
  chatsCargados = [];
  leidoHastaPorChat = {};
  borradoHastaPorChat = {};
}

export async function cargarChats() {
  const [filasChats, filasLeidos] = await Promise.all([
    supabase.from('chats').select('*, mensajes(*)'),
    supabase.from('chats_leidos').select('*'),
  ]);
  const leidos = comprobarRespuesta(filasLeidos);
  leidoHastaPorChat = Object.fromEntries(leidos.map((fila) => [fila.chat_id, fila.leido_hasta]));
  borradoHastaPorChat = Object.fromEntries(leidos.map((fila) => [fila.chat_id, fila.borrado_hasta]));
  chatsCargados = comprobarRespuesta(filasChats).map(convertirFilaEnChat).map(quitarMensajesBorrados);
}

export function obtenerChatPorId(chatId) {
  return chatsCargados.find((chat) => chat.id === chatId) ?? null;
}

/** Chats de una persona, con el más reciente arriba */
export function obtenerChatsDeUsuario(usuarioId) {
  const fechaUltimoMensaje = (chat) => chat.mensajes.at(-1)?.fecha ?? chat.fechaCreacion;
  return chatsCargados
    .filter((chat) => chat.participantes.includes(usuarioId))
    // Un chat que he borrado no sale hasta que haya mensajes nuevos
    .filter((chat) => !borradoHastaPorChat[chat.id] || chat.mensajes.length > 0)
    .sort((a, b) => fechaUltimoMensaje(b).localeCompare(fechaUltimoMensaje(a)));
}

/** La otra persona del chat (no la que está mirando) */
export function obtenerOtroParticipante(chat, usuarioId) {
  const otroId = chat.participantes.find((id) => id !== usuarioId);
  return obtenerUsuarioPorId(otroId);
}

/* ---------- Mensajes sin leer ---------- */

/** Mensajes de la otra persona que llegaron después de la última vez que abrí el chat */
export function contarSinLeerDelChat(chat, usuarioId) {
  const leidoHasta = leidoHastaPorChat[chat.id] ? new Date(leidoHastaPorChat[chat.id]) : null;
  return chat.mensajes.filter(
    (mensaje) => mensaje.autorId !== usuarioId && !mensaje.eliminado && (!leidoHasta || new Date(mensaje.fecha) > leidoHasta),
  ).length;
}

/** Apunta que he leído el chat hasta su último mensaje (en memoria al momento; en Supabase sin esperar) */
export function marcarChatComoLeido(chatId, usuarioId) {
  const chat = obtenerChatPorId(chatId);
  const ultimaFecha = chat?.mensajes.at(-1)?.fecha;
  if (!ultimaFecha || contarSinLeerDelChat(chat, usuarioId) === 0) {
    return;
  }
  leidoHastaPorChat[chatId] = ultimaFecha;
  supabase
    .from('chats_leidos')
    .upsert({ chat_id: chatId, usuario_id: usuarioId, leido_hasta: ultimaFecha })
    .then(({ error }) => { if (error) console.warn('No se pudo guardar el chat como leído', error.message); });
}

/* ---------- Guardar ---------- */

/** Devuelve el chat entre dos personas; si no existe, lo crea */
export async function obtenerOCrearChatEntre(usuarioIdA, usuarioIdB) {
  // En Supabase el id "menor" va siempre primero: así nunca hay dos chats para la misma pareja
  const [participanteA, participanteB] = [usuarioIdA, usuarioIdB].sort();
  const chatExistente = chatsCargados.find(
    (chat) => chat.participantes[0] === participanteA && chat.participantes[1] === participanteB,
  );
  if (chatExistente) {
    return chatExistente;
  }

  const { data, error } = await supabase
    .from('chats')
    .insert({ participante_a: participanteA, participante_b: participanteB })
    .select()
    .single();

  // Si justo lo ha creado la otra persona, se usa ese
  const fila = error?.code === CODIGO_ERROR_YA_EXISTE
    ? comprobarRespuesta(await supabase.from('chats').select('*')
      .eq('participante_a', participanteA).eq('participante_b', participanteB).single())
    : comprobarRespuesta({ data, error });

  const chatNuevo = convertirFilaEnChat(fila);
  chatsCargados = [...chatsCargados, chatNuevo];
  return chatNuevo;
}

/** Añade un mensaje a la copia en memoria (sin repetirlo si ya estaba) */
function anadirMensajeAlChat(chatId, mensaje) {
  const chat = obtenerChatPorId(chatId);
  if (!chat || chat.mensajes.some((existente) => existente.id === mensaje.id)) {
    return false;
  }
  chat.mensajes = ordenarPorFecha([...chat.mensajes, mensaje]);
  return true;
}

export async function enviarMensaje(chatId, autorId, texto) {
  const fila = comprobarRespuesta(await supabase
    .from('mensajes')
    .insert({ chat_id: chatId, autor_id: autorId, texto: texto.trim() })
    .select()
    .single());
  const mensaje = convertirFilaEnMensaje(fila);
  anadirMensajeAlChat(chatId, mensaje);
  return mensaje;
}

/* ---------- Borrar ---------- */

function marcarMensajeEliminado(chat, mensajeId) {
  chat.mensajes = chat.mensajes.map((mensaje) =>
    (mensaje.id === mensajeId ? { ...mensaje, texto: '', eliminado: true } : mensaje));
}

/** Elimina un mensaje MÍO para las dos personas (Supabase comprueba que es mío) */
export async function eliminarMensaje(chatId, mensajeId) {
  comprobarRespuesta(await supabase.rpc('eliminar_mensaje', { mensaje_id: mensajeId }));
  marcarMensajeEliminado(obtenerChatPorId(chatId), mensajeId);
}

/** Quita un chat de mi lista. La otra persona lo sigue teniendo */
export async function borrarChatDeMiLista(chatId, usuarioId) {
  const chat = obtenerChatPorId(chatId);
  const hasta = chat.mensajes.at(-1)?.fecha ?? chat.fechaCreacion;
  comprobarRespuesta(await supabase.from('chats_leidos')
    .upsert({ chat_id: chatId, usuario_id: usuarioId, leido_hasta: hasta, borrado_hasta: hasta }));
  leidoHastaPorChat[chatId] = hasta;
  borradoHastaPorChat[chatId] = hasta;
  chatsCargados = chatsCargados.map((otro) => (otro.id === chatId ? { ...otro, mensajes: [] } : otro));
}

/* ---------- Mensajes en directo (los recibe avisosEnDirecto.js) ---------- */

/**
 * Guarda en memoria un mensaje que acaba de llegar.
 * Devuelve 'nuevo', 'repetido' o 'chatDesconocido' (un chat que alguien acaba de abrirme).
 */
export function anadirMensajeRecibido(fila) {
  if (!obtenerChatPorId(fila.chat_id)) {
    return 'chatDesconocido';
  }
  return anadirMensajeAlChat(fila.chat_id, convertirFilaEnMensaje(fila)) ? 'nuevo' : 'repetido';
}

/** La otra persona ha eliminado un mensaje: se quita también aquí */
export function aplicarMensajeCambiado(fila) {
  const chat = obtenerChatPorId(fila.chat_id);
  if (chat && fila.eliminado) marcarMensajeEliminado(chat, fila.id);
}
