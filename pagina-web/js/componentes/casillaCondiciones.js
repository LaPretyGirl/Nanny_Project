/* =========================================================
   CASILLA "TENGO 18 AÑOS Y ACEPTO LAS CONDICIONES"
   Obligatoria para crear una cuenta (con email o con Google).
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

export function crearHtmlCasillaCondiciones(id = 'campoAceptoCondiciones') {
  const enlaceCondiciones = `<a href="#/condiciones" target="_blank" rel="noopener">${t('legal.condiciones.enlace')}</a>`;
  const enlacePrivacidad = `<a href="#/privacidad" target="_blank" rel="noopener">${t('legal.privacidad.enlace')}</a>`;
  return `
    <label class="campo casilla-condiciones">
      <span class="casilla-condiciones__fila">
        <input type="checkbox" id="${id}" name="aceptoCondiciones">
        <span>${t('legal.casilla', { condiciones: enlaceCondiciones, privacidad: enlacePrivacidad })}</span>
      </span>
    </label>`;
}
