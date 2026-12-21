/* =========================================================
   AVATAR
   Foto de perfil; si no hay foto, iniciales sobre un color
   pastel (siempre el mismo color para la misma persona).
   ========================================================= */

import { escaparHtml, obtenerIniciales } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';

const COLORES_AVATAR = [
  'var(--color-melocoton)',
  'var(--color-lila)',
  'var(--color-mantequilla)',
  'var(--color-aguamarina-claro)',
  'var(--color-rosa)',
  'var(--color-cielo)',
];

function elegirColorAvatar(texto = '') {
  const suma = [...texto].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  return COLORES_AVATAR[suma % COLORES_AVATAR.length];
}

/** tamano: 'pequeno' | 'mediano' | 'grande' */
export function crearHtmlAvatar(usuario, tamano = 'mediano') {
  const nombre = usuario?.nombre ?? '';
  const clases = `avatar avatar--${tamano}`;

  if (usuario?.foto) {
    return `<div class="${clases}"><img src="${escaparHtml(usuario.foto)}" alt="${escaparHtml(t('avatar.altFoto', { nombre }))}"></div>`;
  }
  const color = elegirColorAvatar(usuario?.id ?? nombre);
  return `<div class="${clases}" style="background:${color}" aria-hidden="true">${escaparHtml(obtenerIniciales(nombre))}</div>`;
}
