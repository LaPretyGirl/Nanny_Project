/* =========================================================
   PANTALLA: CONVERSACIÓN (un chat abierto)
   Los mensajes de la otra persona aparecen solos, en directo.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  obtenerChatPorId, obtenerOtroParticipante, enviarMensaje, escucharMensajesDelChat,
} from '../datos/chats.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { ICONOS } from '../componentes/iconos.js';
import { ROLES } from '../datos/constantes.js';
import { escaparHtml, formatearHoraMensaje } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';
import { navegarA } from '../utilidades/navegacion.js';

function crearHtmlMensaje(mensaje, usuarioActualId) {
  const tipo = mensaje.autorId === usuarioActualId ? 'enviado' : 'recibido';
  // Sin saltos de línea dentro del div: el CSS respeta los saltos (pre-line) del texto del mensaje
  const hora = `<span class="mensaje__hora">${formatearHoraMensaje(mensaje.fecha)}</span>`;
  return `<div class="mensaje mensaje--${tipo}">${escaparHtml(mensaje.texto)}${hora}</div>`;
}

function pintarMensajes(contenedor, chatId, usuarioActualId) {
  const chat = obtenerChatPorId(chatId);
  const listaMensajes = contenedor.querySelector('#listaMensajes');
  listaMensajes.innerHTML = chat.mensajes.length
    ? chat.mensajes.map((mensaje) => crearHtmlMensaje(mensaje, usuarioActualId)).join('')
    : `<p class="texto-suave mensaje-vacio">${t('conversacion.primerMensaje')}</p>`;
  window.scrollTo(0, document.body.scrollHeight);
}

export function pintarPantallaConversacion(contenedor, chatId) {
  const usuarioActual = obtenerUsuarioActual();
  const chat = obtenerChatPorId(chatId);

  // Si el chat no existe o no es tuyo, vuelves a la lista
  if (!chat || !chat.participantes.includes(usuarioActual.id)) {
    navegarA('chats');
    return;
  }

  const otraPersona = obtenerOtroParticipante(chat, usuarioActual.id) ?? { nombre: t('comun.usuarioEliminado') };
  const enlacePerfil = otraPersona.rol === ROLES.CANGURO ? `href="#/canguro/${encodeURIComponent(otraPersona.id)}"` : '';

  contenedor.innerHTML = `
    <section class="pantalla pantalla-conversacion">
      <header class="cabecera-pantalla cabecera-conversacion">
        <a href="#/chats" id="botonVolverChats" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <a ${enlacePerfil} class="cabecera-conversacion__persona">
          ${crearHtmlAvatar(otraPersona, 'pequeno')}
          <span>${escaparHtml(otraPersona.nombre)}</span>
        </a>
      </header>

      <div id="listaMensajes" class="lista-mensajes"></div>

      <form id="formularioMensaje" class="formulario-mensaje">
        <input id="campoMensaje" class="campo__entrada" type="text" placeholder="${t('conversacion.placeholder')}"
               autocomplete="off" maxlength="1000" aria-label="${t('conversacion.mensaje')}">
        <button type="submit" id="botonEnviarMensaje" class="boton boton--principal" aria-label="${t('conversacion.enviar')}">${ICONOS.enviar}</button>
      </form>
    </section>`;

  pintarMensajes(contenedor, chatId, usuarioActual.id);

  const formulario = contenedor.querySelector('#formularioMensaje');
  const campoMensaje = contenedor.querySelector('#campoMensaje');
  campoMensaje.focus();

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const texto = campoMensaje.value.trim();
    if (!texto) {
      return;
    }
    campoMensaje.value = '';
    try {
      await enviarMensaje(chatId, usuarioActual.id, texto);
    } catch {
      campoMensaje.value = texto; // para no perder lo escrito
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    pintarMensajes(contenedor, chatId, usuarioActual.id);
  });

  // Al salir de la pantalla, el router llama a esta función y se deja de escuchar
  return escucharMensajesDelChat(chatId, () => pintarMensajes(contenedor, chatId, usuarioActual.id));
}
