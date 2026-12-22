/* =========================================================
   APP.JS — Punto de entrada
   1. Pone el idioma en <html lang>
   2. Recupera la sesión guardada (Supabase)
   3. Arranca el router, que pinta la pantalla que toca
   ========================================================= */

import { iniciarRouter } from './router.js';
import { aplicarIdiomaAlDocumento } from './idiomas/idiomas.js';
import { prepararSesion } from './datos/sesion.js';
import { borrarDatosAntiguosDelPrototipo } from './datos/almacenamiento.js';

aplicarIdiomaAlDocumento();
borrarDatosAntiguosDelPrototipo();
await prepararSesion();
iniciarRouter();
