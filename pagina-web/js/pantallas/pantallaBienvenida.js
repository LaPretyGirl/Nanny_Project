/* =========================================================
   PANTALLA: BIENVENIDA (portada)
   #/bienvenida → lo primero que ve quien entra sin sesión.
   Corta a propósito: qué es Cangur, crear cuenta o entrar.
   Cómo se usa se explica en el tutorial, ya con la cuenta creada.
   ========================================================= */

import { NOMBRE_APP } from '../datos/constantes.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { crearHtmlEnlacesLegales } from '../componentes/enlacesLegales.js';
import { crearHtmlTarjetaInstalarApp, activarTarjetaInstalarApp } from '../componentes/tarjetaInstalarApp.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaBienvenida(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-bienvenida">
      <header class="portada__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${t('app.lema')}</p>
        <p class="portada__intro">${t('portada.intro')}</p>
        <div class="portada__botones">
          <a href="#/registro" id="botonEmpezar" class="boton boton--principal boton--ancho">${t('portada.empezar')}</a>
          <a href="#/iniciar-sesion" id="botonYaTengoCuenta" class="boton boton--secundario boton--ancho">${t('portada.yaTengoCuenta')}</a>
        </div>
      </header>

      ${crearHtmlTarjetaInstalarApp()}

      <footer class="registro__idiomas">${crearHtmlSelectorIdioma()}${crearHtmlEnlacesLegales()}</footer>
    </section>`;

  activarSelectorIdioma(contenedor);
  return activarTarjetaInstalarApp(contenedor);
}
