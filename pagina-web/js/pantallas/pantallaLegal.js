/* =========================================================
   PANTALLAS LEGALES
   #/privacidad  → política de privacidad (RGPD)
   #/condiciones → condiciones de uso y aviso legal
   Se ven con y sin sesión iniciada. Los textos están en
   idiomas/textosLegales.js.
   ========================================================= */

import { hayCuentaConectada } from '../datos/sesion.js';
import {
  TEXTOS_LEGALES, DATOS_RESPONSABLE, FECHA_ACTUALIZACION_LEGAL,
  IDIOMAS_CON_TEXTO_LEGAL, IDIOMA_LEGAL_POR_DEFECTO,
} from '../idiomas/textosLegales.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { escaparHtml, formatearFechaCorta } from '../utilidades/texto.js';
import { obtenerIdiomaActual, t } from '../idiomas/idiomas.js';

/** Cambia {nombre}, {email}... por los datos de DATOS_RESPONSABLE */
function rellenarDatosResponsable(texto) {
  return texto.replace(/\{(\w+)\}/g, (original, clave) => DATOS_RESPONSABLE[clave] ?? original);
}

function crearPantallaLegal(tipoDocumento) {
  return function pintarPantallaLegal(contenedor) {
    const idiomaActual = obtenerIdiomaActual();
    const tieneTraduccion = IDIOMAS_CON_TEXTO_LEGAL.includes(idiomaActual);
    const apartados = TEXTOS_LEGALES[tieneTraduccion ? idiomaActual : IDIOMA_LEGAL_POR_DEFECTO][tipoDocumento];
    const rutaVolver = hayCuentaConectada() ? '#/ajustes' : '#/bienvenida';

    contenedor.innerHTML = `
      <section class="pantalla pantalla-legal">
        <header class="cabecera-pantalla">
          <a href="${rutaVolver}" id="botonVolverLegal" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
          <h1>${t(`legal.${tipoDocumento}.titulo`)}</h1>
        </header>
        ${tieneTraduccion ? '' : `<p class="tarjeta aviso-resena">🌐 ${t('legal.soloEnIngles')}</p>`}
        <p class="texto-suave">${t('legal.actualizado', { fecha: formatearFechaCorta(FECHA_ACTUALIZACION_LEGAL) })}</p>
        ${apartados.map(([titulo, parrafos]) => `
          <article class="apartado-legal">
            <h2 class="titulo-seccion">${escaparHtml(titulo)}</h2>
            ${parrafos.map((parrafo) => `<p>${escaparHtml(rellenarDatosResponsable(parrafo))}</p>`).join('')}
          </article>`).join('')}
        ${hayCuentaConectada() ? '' : `<footer class="registro__idiomas">${crearHtmlSelectorIdioma()}</footer>`}
      </section>`;

    activarSelectorIdioma(contenedor);
  };
}

export const pintarPantallaPrivacidad = crearPantallaLegal('privacidad');
export const pintarPantallaCondiciones = crearPantallaLegal('condiciones');
