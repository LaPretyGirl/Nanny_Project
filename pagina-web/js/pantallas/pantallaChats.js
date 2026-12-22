/* =========================================================
   PANTALLA: CHATS (lista de conversaciones)
   Segunda pestaña de la barra.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerChatsDeUsuario, obtenerOtroParticipante } from '../datos/chats.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { escaparHtml, formatearHoraMensaje } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';

function crearHtmlFilaChat(chat, usuarioActual) {
  const otraPersona = obtenerOtroParticipante(chat, usuarioActual.id) ?? { nombre: t('comun.usuarioEliminado') };
  const ultimoMensaje = chat.mensajes.at(-1);
  const textoUltimoMensaje = ultimoMensaje
    ? `${ultimoMensaje.autorId === usuarioActual.id ? t('chats.tu') : ''}${ultimoMensaje.texto}`
    : t('chats.sinMensajes');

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
  // Los chats con personas bloqueadas (por mí o que me han bloqueado) no se muestran
  const chats = obtenerChatsDeUsuario(usuarioActual.id)
    .filter((chat) => !chat.participantes.some((id) => id !== usuarioActual.id && hayBloqueoEntre(usuarioActual.id, id)));

  const contenido = chats.length
    ? `<div class="lista-chats" id="listaChats">${chats.map((chat) => crearHtmlFilaChat(chat, usuarioActual)).join('')}</div>`
    : `<div class="estado-vacio">
         <div class="estado-vacio__emoji">💬</div>
         <p>${t('chats.vacio.titulo')}</p>
         <p>${t('chats.vacio.texto')}</p>
         <br>
         <a href="#/busqueda" class="boton boton--principal boton--pequeno">${t('chats.vacio.boton')}</a>
       </div>`;

  contenedor.innerHTML = `
    <section class="pantalla pantalla-chats">
      <header class="cabecera-pantalla"><h1>${t('chats.titulo')}</h1></header>
      ${contenido}
    </section>`;
}
