/* =========================================================
   CHATS (tablas "chats" y "mensajes" de Supabase)
   Conversaciones entre dos personas. Solo se descargan
   los chats de quien ha iniciado sesión.

   Forma en la web: { id, participantes: [usuarioIdA, usuarioIdB], fechaCreacion,
                      mensajes: [{ id, autorId, texto, fecha }] }

   Mensajes sin leer: la tabla "chats_leidos" guarda hasta cuándo
   ha leído cada persona cada chat. Los mensajes nuevos llegan
   en directo con avisosEnDirecto.js.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { obtenerUsuarioPorId } from './usuarios.js';

const CODIGO_ERROR_YA_EXISTE = '23505';

function convertirFilaEnMensaje(fila) {
  return { id: fila.id, autorId: fila.autor_id, texto: fila.texto, fecha: fila.fecha };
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

export function vaciarChatsCargados() {
  chatsCargados = [];
  leidoHastaPorChat = {};
}

export async function cargarChats() {
  const [filasChats, filasLeidos] = await Promise.all([
    supabase.from('chats').select('*, mensajes(*)'),
    supabase.from('chats_leidos').select('chat_id, leido_hasta'),
  ]);
  chatsCargados = comprobarRespuesta(filasChats).map(convertirFilaEnChat);
  leidoHastaPorChat = Object.fromEntries(
    comprobarRespuesta(filasLeidos).map((fila) => [fila.chat_id, fila.leido_hasta]),
  );
}

export function obtenerChatPorId(chatId) {
  return chatsCargados.find((chat) => chat.id === chatId) ?? null;
}

/** Chats de una persona, con el más reciente arriba */
export function obtenerChatsDeUsuario(usuarioId) {
  const fechaUltimoMensaje = (chat) => chat.mensajes.at(-1)?.fecha ?? chat.fechaCreacion;
  return chatsCargados
    .filter((chat) => chat.participantes.includes(usuarioId))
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
    (mensaje) => mensaje.autorId !== usuarioId && (!leidoHasta || new Date(mensaje.fecha) > leidoHasta),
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
