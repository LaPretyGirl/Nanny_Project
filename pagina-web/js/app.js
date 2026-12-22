/* =========================================================
   APP.JS — Punto de entrada
   1. Pone el aspecto (tema y letra) y el idioma en <html>
   2. Recupera la sesión guardada (Supabase)
   3. Arranca el router, que pinta la pantalla que toca
   4. Prepara "instalar como app" (y que se abra sin internet)
   ========================================================= */

import { iniciarRouter } from './router.js';
import { aplicarIdiomaAlDocumento } from './idiomas/idiomas.js';
import { prepararSesion } from './datos/sesion.js';
import { borrarDatosAntiguosDelPrototipo } from './datos/almacenamiento.js';
import { prepararInstalacionApp } from './utilidades/instalacionApp.js';
import { prepararTeclado } from './utilidades/teclado.js';
import { aplicarAspecto } from './utilidades/aspecto.js';

prepararInstalacionApp(); // antes de esperar a nada, para no perder el aviso de instalar
aplicarAspecto();
prepararTeclado();
aplicarIdiomaAlDocumento();
borrarDatosAntiguosDelPrototipo();
await prepararSesion();
iniciarRouter();
