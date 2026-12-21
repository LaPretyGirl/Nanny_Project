/* =========================================================
   APP.JS — Punto de entrada
   1. Pone el idioma en <html lang>
   2. Carga los perfiles de ejemplo (solo la primera vez)
   3. Arranca el router, que pinta la pantalla que toca
   ========================================================= */

import { cargarDatosEjemploSiHaceFalta } from './datos/datosEjemplo.js';
import { iniciarRouter } from './router.js';
import { aplicarIdiomaAlDocumento } from './idiomas/idiomas.js';

aplicarIdiomaAlDocumento();
cargarDatosEjemploSiHaceFalta();
iniciarRouter();
