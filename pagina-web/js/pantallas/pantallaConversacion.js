/* =========================================================
   PANTALLA: CONVERSACIÓN (un chat abierto)
   Los mensajes de la otra persona aparecen solos, en directo
   (avisosEnDirecto.js), y al verlos se marcan como leídos.
   Para borrar un mensaje mío hay que mantenerlo pulsado.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  obtenerChatPorId, obtenerOtroParticipante, enviarMensaje, eliminarMensaje, marcarChatComoLeido,
} from '../datos/chats.js';
import { EVENTO_NOVEDADES, TIPOS_NOVEDAD } from '../datos/avisosEnDirecto.js';
import { actualizarNumerosAvisos } from '../componentes/barraNavegacion.js';
import { preguntar } from '../componentes/dialogo.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { ICONOS } from '../componentes/iconos.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { crearHtmlAccionesSeguridad, activarAccionesSeguridad } from '../componentes/accionesSeguridad.js';
import { ROLES } from '../datos/constantes.js';
import { escaparHtml, formatearHoraMensaje } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';
import { navegarA } from '../utilidades/navegacion.js';
import { activarPulsacionLarga } from '../utilidades/pulsacionLarga.js';
import { ensenarConsejoUnaVez } from '../utilidades/consejos.js';

function crearHtmlMensaje(mensaje, usuarioActualId) {
  const tipo = mensaje.autorId === usuarioActualId ? 'enviado' : 'recibido';
  // Sin saltos de línea dentro del div: el CSS respeta los saltos (pre-line) del texto del mensaje
  const hora = `<span class="mensaje__hora">${formatearHoraMensaje(mensaje.fecha)}</span>`;
  if (mensaje.eliminado) {
    return `<div class="mensaje mensaje--${tipo} mensaje--eliminado">${t('conversacion.eliminado')}${hora}</div>`;
  }
  // Los míos se pueden borrar manteniéndolos pulsados
  const extras = tipo === 'enviado' ? `data-eliminar-mensaje="${mensaje.id}" tabindex="0"` : '';
  return `<div class="mensaje mensaje--${tipo} ${extras && 'mantener-pulsado'}" ${extras}>${escaparHtml(mensaje.texto)}${hora}</div>`;
}

function pintarMensajes(contenedor, chatId, usuarioActualId, { bajar = true } = {}) {
  const chat = obtenerChatPorId(chatId);
  const listaMensajes = contenedor.querySelector('#listaMensajes');
  listaMensajes.innerHTML = chat.mensajes.length
    ? chat.mensajes.map((mensaje) => crearHtmlMensaje(mensaje, usuarioActualId)).join('')
    : `<p class="texto-suave mensaje-vacio">${t('conversacion.primerMensaje')}</p>`;
  if (bajar) window.scrollTo(0, document.body.scrollHeight);
  // Lo que se ve en pantalla ya está leído
  marcarChatComoLeido(chatId, usuarioActualId);
  actualizarNumerosAvisos();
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
  const hayBloqueo = otraPersona.id ? hayBloqueoEntre(usuarioActual.id, otraPersona.id) : false;
  const mostrarSeguridad = otraPersona.id && !otraPersona.esEjemplo && !hayBloqueo;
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
      ${mostrarSeguridad ? crearHtmlAccionesSeguridad(otraPersona) : ''}

      <div id="listaMensajes" class="lista-mensajes"></div>

      ${hayBloqueo ? `<p class="aviso-resena tarjeta">🚫 ${t('seguridad.hayBloqueo')}</p>` : `
      <form id="formularioMensaje" class="formulario-mensaje">
        <input id="campoMensaje" class="campo__entrada" type="text" placeholder="${t('conversacion.placeholder')}"
               autocomplete="off" maxlength="1000" aria-label="${t('conversacion.mensaje')}">
        <button type="submit" id="botonEnviarMensaje" class="boton boton--principal" aria-label="${t('conversacion.enviar')}">${ICONOS.enviar}</button>
      </form>`}
    </section>`;

  pintarMensajes(contenedor, chatId, usuarioActual.id);
  if (hayBloqueo) {
    return undefined;
  }
  if (mostrarSeguridad) {
    activarAccionesSeguridad(contenedor, { miId: usuarioActual.id, otraPersona, rutaAlTerminar: 'chats' });
  }

  const formulario = contenedor.querySelector('#formularioMensaje');
  const campoMensaje = contenedor.querySelector('#campoMensaje');
  // En el móvil no se abre el teclado solo: así se ve la conversación entera al entrar
  if (!window.matchMedia('(pointer: coarse)').matches) campoMensaje.focus();
  // Al pulsar "enviar" el teclado sigue abierto, para poder escribir otro mensaje
  contenedor.querySelector('#botonEnviarMensaje').addEventListener('pointerdown', (evento) => evento.preventDefault());

  if (chat.mensajes.some((mensaje) => mensaje.autorId === usuarioActual.id)) ensenarConsejoUnaVez('conversacion.consejoBorrar');
  activarPulsacionLarga(contenedor.querySelector('#listaMensajes'), '[data-eliminar-mensaje]', async (globo) => {
    const seguro = await preguntar({ titulo: t('conversacion.confirmarEliminar'), texto: t('conversacion.confirmarEliminarTexto'), textoBoton: t('comun.borrar') });
    if (!seguro) return;
    try {
      await eliminarMensaje(chatId, Number(globo.dataset.eliminarMensaje));
    } catch {
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    pintarMensajes(contenedor, chatId, usuarioActual.id, { bajar: false });
  });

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

  // Mensaje nuevo en ESTE chat → se pinta (y queda leído)
  const alHaberNovedades = ({ detail }) => {
    if (detail.tipo === TIPOS_NOVEDAD.MENSAJE && detail.chatId === chatId) {
      pintarMensajes(contenedor, chatId, usuarioActual.id);
    }
  };
  window.addEventListener(EVENTO_NOVEDADES, alHaberNovedades);
  // Al abrirse el teclado, el último mensaje sigue a la vista
  const alCambiarAltura = () => { if (document.activeElement === campoMensaje) window.scrollTo(0, document.body.scrollHeight); };
  window.visualViewport?.addEventListener('resize', alCambiarAltura);
  // Al salir de la pantalla, el router llama a esta función y se deja de escuchar
  return () => {
    window.removeEventListener(EVENTO_NOVEDADES, alHaberNovedades);
    window.visualViewport?.removeEventListener('resize', alCambiarAltura);
  };
}
