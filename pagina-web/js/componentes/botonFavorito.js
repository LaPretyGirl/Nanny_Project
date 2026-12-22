/* =========================================================
   BOTÓN CORAZÓN (favoritos)
   Sale en cada tarjeta de la búsqueda y en el perfil de una canguro.
   Un solo "escuchador" por pantalla: activarBotonesFavorito(contenedor).
   ========================================================= */

import { esFavorita, alternarFavorita } from '../datos/favoritos.js';
import { obtenerUsuarioActual } from '../datos/sesion.js';
import { mostrarAviso } from './aviso.js';
import { t } from '../idiomas/idiomas.js';

function textoBoton(favorita) {
  return t(favorita ? 'favoritos.quitar' : 'favoritos.guardar');
}

export function crearHtmlBotonFavorito(canguroId, clase = '') {
  const favorita = esFavorita(canguroId);
  return `
    <button type="button" class="boton-favorito ${favorita ? 'boton-favorito--activo' : ''} ${clase}"
            data-favorito="${canguroId}" aria-pressed="${favorita}"
            aria-label="${textoBoton(favorita)}" title="${textoBoton(favorita)}">
      <span aria-hidden="true">${favorita ? '❤️' : '🤍'}</span>
    </button>`;
}

function pintarEstado(boton, favorita) {
  boton.classList.toggle('boton-favorito--activo', favorita);
  boton.setAttribute('aria-pressed', String(favorita));
  boton.setAttribute('aria-label', textoBoton(favorita));
  boton.title = textoBoton(favorita);
  boton.querySelector('span').textContent = favorita ? '❤️' : '🤍';
}

/** alCambiar(canguroId, favorita): opcional, por si la pantalla quiere repintar algo */
export function activarBotonesFavorito(contenedor, alCambiar = () => {}) {
  contenedor.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-favorito]');
    if (!boton) return;
    evento.preventDefault(); // que no abra la tarjeta
    evento.stopPropagation();
    const canguroId = boton.dataset.favorito;
    // Se cambia al momento; si falla, se deshace
    const favoritaAntes = esFavorita(canguroId);
    pintarEstado(boton, !favoritaAntes);
    boton.disabled = true;
    try {
      const favorita = await alternarFavorita(obtenerUsuarioActual().id, canguroId);
      mostrarAviso(t(favorita ? 'favoritos.guardada' : 'favoritos.quitada'), 'exito');
      alCambiar(canguroId, favorita);
    } catch {
      pintarEstado(boton, favoritaAntes);
      mostrarAviso(t('error.conexion'), 'error');
    } finally {
      boton.disabled = false;
    }
  });
}
