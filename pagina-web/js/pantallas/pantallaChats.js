/* =========================================================
   PANTALLA: CHATS (lista de conversaciones)
   Segunda pestaña de la barra. Los chats con mensajes sin leer
   salen resaltados con su numerito, y la lista se pone al día
   sola cuando llega un mensaje.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerChatsDeUsuario, obtenerOtroParticipante, contarSinLeerDelChat } from '../datos/chats.js';
import { EVENTO_NOVEDADES, TIPOS_NOVEDAD } from '../datos/avisosEnDirecto.js';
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

  const sinLeer = contarSinLeerDelChat(chat, usuarioActual.id);

  return `
    <a href="#/chats/${encodeURIComponent(chat.id)}" class="fila-chat ${sinLeer ? 'fila-chat--sin-leer' : ''}">
      ${crearHtmlAvatar(otraPersona, 'mediano')}
      <div class="fila-chat__info">
        <div class="fila-chat__nombre">${escaparHtml(otraPersona.nombre)}</div>
        <div class="fila-chat__ultimo-mensaje">${escaparHtml(textoUltimoMensaje)}</div>
      </div>
      <div class="fila-chat__lado">
        ${ultimoMensaje ? `<span class="fila-chat__hora">${formatearHoraMensaje(ultimoMensaje.fecha)}</span>` : ''}
        ${sinLeer ? `<span class="fila-chat__sin-leer" aria-label="${t('nav.avisos', { numero: sinLeer })}">${sinLeer}</span>` : ''}
      </div>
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

/** Pinta la lista y la vuelve a pintar cuando llega un mensaje. Devuelve la función para dejar de escuchar */
export function pintarPantallaChatsEnDirecto(contenedor) {
  pintarPantallaChats(contenedor);
  const alHaberNovedades = ({ detail }) => {
    if (detail.tipo === TIPOS_NOVEDAD.MENSAJE) pintarPantallaChats(contenedor);
  };
  window.addEventListener(EVENTO_NOVEDADES, alHaberNovedades);
  return () => window.removeEventListener(EVENTO_NOVEDADES, alHaberNovedades);
}
