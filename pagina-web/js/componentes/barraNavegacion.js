/* =========================================================
   BARRA DE NAVEGACIÓN INFERIOR
   Orden: Perfil · Chats · Búsqueda · Ajustes
   Para añadir un botón nuevo, añádelo a BOTONES_BARRA.
   ========================================================= */

import { ICONOS } from './iconos.js';

const BOTONES_BARRA = [
  { id: 'botonPerfil', seccion: 'perfil', ruta: 'perfil', texto: 'Perfil', icono: ICONOS.perfil },
  { id: 'botonChat', seccion: 'chats', ruta: 'chats', texto: 'Chats', icono: ICONOS.chat },
  { id: 'botonBusqueda', seccion: 'busqueda', ruta: 'busqueda', texto: 'Buscar', icono: ICONOS.busqueda },
  { id: 'botonAjustes', seccion: 'ajustes', ruta: 'ajustes', texto: 'Ajustes', icono: ICONOS.ajustes },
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
        ${boton.icono}
        <span>${boton.texto}</span>
      </a>`;
  }).join('');
}
