/* =========================================================
   TARJETA "INSTALA CANGUR EN TU MÓVIL"
   Sale en Ajustes y en la portada. Se adapta al móvil:
   botón (Android/Chrome), pasos (iPhone) o pista del menú.
   Si ya está instalada, no sale.
   ========================================================= */

import {
  obtenerFormaDeInstalar, instalarApp, EVENTO_INSTALACION,
} from '../utilidades/instalacionApp.js';
import { mostrarAviso } from './aviso.js';
import { t } from '../idiomas/idiomas.js';

function crearHtmlContenido(forma) {
  const explicacion = {
    boton: `<button type="button" id="botonInstalarApp" class="boton boton--principal boton--pequeno">📲 ${t('instalar.boton')}</button>`,
    iphone: `<p class="tarjeta-instalar__pasos">${t('instalar.pasosIphone')}</p>`,
    navegador: `<p class="tarjeta-instalar__pasos">${t('instalar.pasosNavegador')}</p>`,
  }[forma];
  return `
    <div class="tarjeta-instalar__icono" aria-hidden="true"><img src="img/iconos/icono-192.png" alt="" width="56" height="56"></div>
    <div class="tarjeta-instalar__texto">
      <strong>${t('instalar.titulo')}</strong>
      <p>${t('instalar.texto')}</p>
      ${explicacion}
    </div>`;
}

export function crearHtmlTarjetaInstalarApp() {
  const forma = obtenerFormaDeInstalar();
  return `
    <section id="tarjetaInstalarApp" class="tarjeta tarjeta-instalar" ${forma === 'instalada' ? 'hidden' : ''}>
      ${forma === 'instalada' ? '' : crearHtmlContenido(forma)}
    </section>`;
}

/** Devuelve la función para dejar de escuchar (al salir de la pantalla) */
export function activarTarjetaInstalarApp(contenedor) {
  const repintar = () => {
    const tarjeta = contenedor.querySelector('#tarjetaInstalarApp');
    if (!tarjeta) return;
    const forma = obtenerFormaDeInstalar();
    tarjeta.hidden = forma === 'instalada';
    tarjeta.innerHTML = forma === 'instalada' ? '' : crearHtmlContenido(forma);
  };

  contenedor.addEventListener('click', async (evento) => {
    if (!evento.target.closest('#botonInstalarApp')) return;
    if (await instalarApp()) mostrarAviso(t('instalar.hecho'), 'exito');
  });
  window.addEventListener(EVENTO_INSTALACION, repintar);
  return () => window.removeEventListener(EVENTO_INSTALACION, repintar);
}
