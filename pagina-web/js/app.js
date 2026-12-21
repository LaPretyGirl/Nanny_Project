/* =========================================================
   APP.JS — Punto de entrada
   1. Carga los perfiles de ejemplo (solo la primera vez)
   2. Arranca el router, que pinta la pantalla que toca
   ========================================================= */

import { cargarDatosEjemploSiHaceFalta } from './datos/datosEjemplo.js';
import { iniciarRouter } from './router.js';

cargarDatosEjemploSiHaceFalta();
iniciarRouter();
