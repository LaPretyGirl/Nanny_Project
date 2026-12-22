/* =========================================================
   BARRA DE NAVEGACIÓN INFERIOR
   Orden: Perfil · Chats · Búsqueda · Reservas · Ajustes
   Para añadir un botón nuevo, añádelo a BOTONES_BARRA.

   Numeritos (avisos): Chats → mensajes sin leer;
   Reservas → peticiones por contestar / respuestas nuevas;
   Ajustes → certificados por revisar (solo quien administra).
   También salen en el título de la pestaña y en el icono
   de la app instalada.
   ========================================================= */

import { ICONOS } from './iconos.js';
import { obtenerUsuarioActual } from '../datos/sesion.js';
import { contarAvisos } from '../logica/avisos.js';
import { t } from '../idiomas/idiomas.js';

const MAXIMO_NUMERO_VISIBLE = 9; // más de 9 → "9+"

const BOTONES_BARRA = [
  { id: 'botonPerfil', seccion: 'perfil', ruta: 'perfil', claveTexto: 'nav.perfil', icono: ICONOS.perfil },
  { id: 'botonChat', seccion: 'chats', ruta: 'chats', claveTexto: 'nav.chats', icono: ICONOS.chat, aviso: 'chats' },
  { id: 'botonBusqueda', seccion: 'busqueda', ruta: 'busqueda', claveTexto: 'nav.buscar', icono: ICONOS.busqueda },
  { id: 'botonReservas', seccion: 'reservas', ruta: 'contrataciones', claveTexto: 'nav.reservas', icono: ICONOS.reservas, aviso: 'reservas' },
  { id: 'botonAjustes', seccion: 'ajustes', ruta: 'ajustes', claveTexto: 'nav.ajustes', icono: ICONOS.ajustes, aviso: 'ajustes' },
];

/**
 * Pinta la barra marcando la sección activa.
 * Si seccionActiva es null (registro, inicio de sesión) la barra se esconde.
 */
export function pintarBarraNavegacion(seccionActiva) {
  const barraNavegacion = document.getElementById('barraNavegacion');
  const aplicacion = document.getElementById('aplicacion');
  const mostrarBarra = Boolean(seccionActiva);

  barraNavegacion.hidden = !mostrarBarra;
  aplicacion.classList.toggle('aplicacion--sin-barra', !mostrarBarra);
  if (!mostrarBarra) {
    return;
  }

  barraNavegacion.innerHTML = BOTONES_BARRA.map((boton) => {
    const estaActivo = boton.seccion === seccionActiva;
    return `
      <a href="#/${boton.ruta}" id="${boton.id}"
         class="barra-navegacion__boton ${estaActivo ? 'barra-navegacion__boton--activo' : ''}"
         ${estaActivo ? 'aria-current="page"' : ''}>
        <span class="barra-navegacion__icono">
          ${boton.icono}
          ${boton.aviso ? `<span class="barra-navegacion__numero" data-aviso="${boton.aviso}" hidden></span>` : ''}
        </span>
        <span>${t(boton.claveTexto)}</span>
      </a>`;
  }).join('');
  actualizarNumerosAvisos();
}

/** Pone al día los numeritos (se llama al pintar la barra y cuando llega algo en directo) */
export function actualizarNumerosAvisos() {
  const avisos = contarAvisos(obtenerUsuarioActual());

  document.querySelectorAll('[data-aviso]').forEach((numero) => {
    const cantidad = avisos[numero.dataset.aviso] ?? 0;
    numero.hidden = cantidad === 0;
    numero.textContent = cantidad > MAXIMO_NUMERO_VISIBLE ? `${MAXIMO_NUMERO_VISIBLE}+` : String(cantidad);
  });

  // Título de la pestaña: "(3) Cangur · …"
  const titulo = `Cangur · ${t('app.lema')}`;
  document.title = avisos.total ? `(${avisos.total}) ${titulo}` : titulo;
  // Numerito en el icono de la app instalada (si el móvil lo permite)
  if ('setAppBadge' in navigator) {
    (avisos.total ? navigator.setAppBadge(avisos.total) : navigator.clearAppBadge()).catch(() => {});
  }
  return avisos;
}

