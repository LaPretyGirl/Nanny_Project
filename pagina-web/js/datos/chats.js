/* =========================================================
   CHATS (tablas "chats" y "mensajes" de Supabase)
   Conversaciones entre dos personas. Solo se descargan
   los chats de quien ha iniciado sesión.

   Forma en la web: { id, participantes: [usuarioIdA, usuarioIdB], fechaCreacion,
                      mensajes: [{ id, autorId, texto, fecha }] }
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

export async function cargarChats() {
  const filas = comprobarRespuesta(await supabase.from('chats').select('*, mensajes(*)'));
  chatsCargados = filas.map(convertirFilaEnChat);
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

/* ---------- Mensajes en directo ---------- */

/**
 * Avisa (llamando a alRecibirMensaje) cada vez que llega un mensaje nuevo a este chat.
 * Devuelve una función para dejar de escuchar (al salir de la pantalla).
 */
export function escucharMensajesDelChat(chatId, alRecibirMensaje) {
  const canal = supabase
    .channel(`mensajes-${chatId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'mensajes', filter: `chat_id=eq.${chatId}` },
      ({ new: fila }) => {
        if (anadirMensajeAlChat(chatId, convertirFilaEnMensaje(fila))) {
          alRecibirMensaje();
        }
      },
    )
    .subscribe();

  return () => supabase.removeChannel(canal);
}
