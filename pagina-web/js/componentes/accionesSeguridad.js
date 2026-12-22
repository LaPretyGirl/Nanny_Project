/* =========================================================
   ACCIONES DE SEGURIDAD: DENUNCIAR Y BLOQUEAR
   Desplegable "🛡️ Seguridad" que sale en el perfil de una
   canguro y dentro de un chat.
   - Denunciar → abre #/denunciar/ID
   - Bloquear  → pide confirmación, bloquea y vuelve atrás
   ========================================================= */

import { bloquearUsuario } from '../datos/bloqueos.js';
import { preguntar } from './dialogo.js';
import { mostrarAviso } from './aviso.js';
import { ponerBotonCargando } from './botonCargando.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

export function crearHtmlAccionesSeguridad(otraPersona) {
  return `
    <details class="acciones-seguridad">
      <summary>🛡️ ${t('seguridad.titulo')}</summary>
      <p class="texto-suave">${t('seguridad.explicacion', { nombre: escaparHtml(otraPersona.nombre) })}</p>
      <div class="acciones-seguridad__botones">
        <a href="#/denunciar/${encodeURIComponent(otraPersona.id)}" id="botonDenunciar" class="boton boton--secundario boton--pequeno">🚩 ${t('seguridad.denunciar')}</a>
        <button type="button" id="botonBloquear" class="boton boton--peligro boton--pequeno">🚫 ${t('seguridad.bloquear')}</button>
      </div>
    </details>`;
}

/** rutaAlTerminar: adónde ir después de bloquear (ej: 'busqueda' o 'chats') */
export function activarAccionesSeguridad(contenedor, { miId, otraPersona, rutaAlTerminar }) {
  const botonBloquear = contenedor.querySelector('#botonBloquear');
  botonBloquear?.addEventListener('click', async () => {
    const seguro = await preguntar({
      titulo: t('seguridad.bloquear'),
      texto: t('seguridad.confirmarBloqueo', { nombre: otraPersona.nombre }),
      textoBoton: t('seguridad.bloquear'),
    });
    if (!seguro) return;
    ponerBotonCargando(botonBloquear, true);
    try {
      await bloquearUsuario(miId, otraPersona.id);
    } catch {
      ponerBotonCargando(botonBloquear, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('seguridad.bloqueado', { nombre: otraPersona.nombre }), 'exito');
    navegarA(rutaAlTerminar);
  });
}
