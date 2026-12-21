/* =========================================================
   LISTA DE RESEÑAS
   Resumen de puntuación + todas las reseñas de una canguro.
   ========================================================= */

import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlEstrellas } from './estrellas.js';
import { escaparHtml, formatearFechaCorta, formatearNumero } from '../utilidades/texto.js';
import { t, contarConPlural } from '../idiomas/idiomas.js';
import { obtenerResenasDeCanguro, calcularResumenPuntuacion } from '../datos/resenas.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';

const PUNTUACION_LIMITE_NEGATIVA = 2;

function crearHtmlResena(resena) {
  const autor = obtenerUsuarioPorId(resena.autorId) ?? { nombre: t('comun.usuarioEliminado') };
  const esNegativa = resena.puntuacion <= PUNTUACION_LIMITE_NEGATIVA;
  return `
    <article class="resena ${esNegativa ? 'resena--negativa' : ''}">
      <div class="resena__cabecera">
        ${crearHtmlAvatar(autor, 'pequeno')}
        <div>
          <div class="resena__autor">${escaparHtml(autor.nombre)}</div>
          ${crearHtmlEstrellas(resena.puntuacion)}
        </div>
        <span class="resena__fecha">${formatearFechaCorta(resena.fecha)}</span>
      </div>
      ${resena.texto ? `<p class="resena__texto">${escaparHtml(resena.texto)}</p>` : ''}
    </article>`;
}

export function crearHtmlSeccionResenas(canguroId, titulo = t('resenas.titulo')) {
  const resenas = obtenerResenasDeCanguro(canguroId);
  const { media, total } = calcularResumenPuntuacion(canguroId);

  const resumen = total > 0
    ? `<div class="resumen-puntuacion">
         <span class="resumen-puntuacion__numero">${formatearNumero(media)}</span>
         <div>${crearHtmlEstrellas(media)}<div class="texto-suave">${contarConPlural(total, 'plural.resenas')}</div></div>
       </div>`
    : '';

  const lista = resenas.length
    ? `<div class="lista-resenas">${resenas.map(crearHtmlResena).join('')}</div>`
    : `<div class="estado-vacio"><div class="estado-vacio__emoji">💬</div>${t('resenas.vacio')}</div>`;

  return `
    <section class="seccion" id="seccionResenas">
      <h2 class="titulo-seccion">${titulo}</h2>
      ${resumen}
      ${lista}
    </section>`;
}
