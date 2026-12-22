/* =========================================================
   ENLACES LEGALES (Privacidad · Condiciones)
   Al pie de las pantallas de entrada. Google pide que la
   página principal enlace a la política de privacidad.
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

export function crearHtmlEnlacesLegales() {
  return `
    <nav class="enlaces-legales" aria-label="${t('ajustes.seccionLegal')}">
      <a href="#/privacidad" id="enlacePrivacidad">${t('legal.privacidad.titulo')}</a>
      <span aria-hidden="true">·</span>
      <a href="#/condiciones" id="enlaceCondiciones">${t('legal.condiciones.titulo')}</a>
    </nav>`;
}
