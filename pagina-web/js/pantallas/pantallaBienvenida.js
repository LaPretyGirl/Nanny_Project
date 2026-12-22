/* =========================================================
   PANTALLA: BIENVENIDA (portada)
   #/bienvenida → lo primero que ve quien entra sin sesión.
   Explica qué es Cangur, cómo funciona, la seguridad y que es
   gratis, y lleva a crear la cuenta o a iniciar sesión.
   ========================================================= */

import { NOMBRE_APP, PUEBLOS_MENORCA } from '../datos/constantes.js';
import { crearHtmlEtiquetas } from '../componentes/grupoChips.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { crearHtmlEnlacesLegales } from '../componentes/enlacesLegales.js';
import { crearHtmlTarjetaInstalarApp, activarTarjetaInstalarApp } from '../componentes/tarjetaInstalarApp.js';
import { t } from '../idiomas/idiomas.js';

/** Los 3 pasos de "¿Cómo funciona?": [emoji, clave] → portada.paso.<clave>.titulo / .texto */
const PASOS = [['🔍', 'busca'], ['💬', 'pide'], ['⭐', 'valora']];

/** Lo que hace Cangur seguro: [emoji, clave] → portada.seguridad.<clave> */
const PUNTOS_SEGURIDAD = [['✅', 'certificado'], ['⭐', 'resenas'], ['🛡️', 'denunciar'], ['🔞', 'mayores']];

function crearHtmlBotonesEmpezar(sufijoId) {
  return `
    <div class="portada__botones">
      <a href="#/registro" id="botonEmpezar${sufijoId}" class="boton boton--principal boton--ancho">${t('portada.empezar')}</a>
      <a href="#/iniciar-sesion" id="botonYaTengoCuenta${sufijoId}" class="boton boton--secundario boton--ancho">${t('portada.yaTengoCuenta')}</a>
    </div>`;
}

export function pintarPantallaBienvenida(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-bienvenida">
      <header class="portada__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${t('app.lema')}</p>
        <p class="portada__intro">${t('portada.intro')}</p>
        ${crearHtmlBotonesEmpezar('Arriba')}
      </header>

      <section class="portada__seccion">
        <h2 class="portada__titulo">${t('portada.comoFunciona')}</h2>
        <ol class="portada__pasos">
          ${PASOS.map(([emoji, clave], indice) => `
            <li class="portada__paso tarjeta">
              <span class="portada__paso-numero">${indice + 1}</span>
              <span class="portada__paso-emoji" aria-hidden="true">${emoji}</span>
              <div>
                <strong>${t(`portada.paso.${clave}.titulo`)}</strong>
                <p>${t(`portada.paso.${clave}.texto`)}</p>
              </div>
            </li>`).join('')}
        </ol>
        <p class="portada__tutorial"><a href="#/tutorial" id="enlaceTutorial">📖 ${t('tutorial.enlacePortada')}</a></p>
      </section>

      <section class="portada__seccion tarjeta portada__canguros">
        <h2 class="portada__titulo">🧸 ${t('portada.paraCanguros.titulo')}</h2>
        <p>${t('portada.paraCanguros.texto')}</p>
      </section>

      <section class="portada__seccion">
        <h2 class="portada__titulo">${t('portada.seguridad.titulo')}</h2>
        <ul class="portada__seguridad">
          ${PUNTOS_SEGURIDAD.map(([emoji, clave]) => `
            <li><span aria-hidden="true">${emoji}</span> ${t(`portada.seguridad.${clave}`)}</li>`).join('')}
        </ul>
      </section>

      <section class="portada__seccion tarjeta portada__gratis">
        <h2 class="portada__titulo">💶 ${t('portada.gratis.titulo')}</h2>
        <p>${t('portada.gratis.texto')}</p>
      </section>

      <section class="portada__seccion">
        <h2 class="portada__titulo">📍 ${t('portada.pueblos')}</h2>
        <div class="portada__pueblos">${crearHtmlEtiquetas(PUEBLOS_MENORCA.map((pueblo) => pueblo.texto), 'cielo')}</div>
      </section>

      ${crearHtmlBotonesEmpezar('Abajo')}

      ${crearHtmlTarjetaInstalarApp()}

      <footer class="registro__idiomas">${crearHtmlSelectorIdioma()}${crearHtmlEnlacesLegales()}</footer>
    </section>`;

  activarSelectorIdioma(contenedor);
  return activarTarjetaInstalarApp(contenedor);
}
