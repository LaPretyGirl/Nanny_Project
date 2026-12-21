/* =========================================================
   PANTALLA: CHATS (lista de conversaciones)
   Segunda pestaña de la barra.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerChatsDeUsuario, obtenerOtroParticipante } from '../datos/chats.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { escaparHtml, formatearHoraMensaje } from '../utilidades/texto.js';

function crearHtmlFilaChat(chat, usuarioActual) {
  const otraPersona = obtenerOtroParticipante(chat, usuarioActual.id) ?? { nombre: 'Usuario eliminado' };
  const ultimoMensaje = chat.mensajes.at(-1);
  const textoUltimoMensaje = ultimoMensaje
    ? `${ultimoMensaje.autorId === usuarioActual.id ? 'Tú: ' : ''}${ultimoMensaje.texto}`
    : 'Todavía no hay mensajes';

  return `
    <a href="#/chats/${encodeURIComponent(chat.id)}" class="fila-chat">
      ${crearHtmlAvatar(otraPersona, 'mediano')}
      <div class="fila-chat__info">
        <div class="fila-chat__nombre">${escaparHtml(otraPersona.nombre)}</div>
        <div class="fila-chat__ultimo-mensaje">${escaparHtml(textoUltimoMensaje)}</div>
      </div>
      ${ultimoMensaje ? `<span class="fila-chat__hora">${formatearHoraMensaje(ultimoMensaje.fecha)}</span>` : ''}
    </a>`;
}

export function pintarPantallaChats(contenedor) {
  const usuarioActual = obtenerUsuarioActual();
  const chats = obtenerChatsDeUsuario(usuarioActual.id);

  const contenido = chats.length
    ? `<div class="lista-chats" id="listaChats">${chats.map((chat) => crearHtmlFilaChat(chat, usuarioActual)).join('')}</div>`
    : `<div class="estado-vacio">
         <div class="estado-vacio__emoji">💬</div>
         <p>Todavía no tienes conversaciones.</p>
         <p>Busca una canguro y pulsa <strong>“Enviar mensaje”</strong> en su perfil.</p>
         <br>
         <a href="#/busqueda" class="boton boton--principal boton--pequeno">Ir a buscar</a>
       </div>`;

  contenedor.innerHTML = `
    <section class="pantalla pantalla-chats">
      <header class="cabecera-pantalla"><h1>Chats</h1></header>
      ${contenido}
    </section>`;
}
