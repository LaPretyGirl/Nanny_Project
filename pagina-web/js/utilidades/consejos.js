/* =========================================================
   CONSEJOS
   Avisos cortos que se enseñan UNA sola vez en este navegador,
   para contar gestos que no se ven (ej: mantener pulsado).
   ========================================================= */

import { leerDato, guardarDato } from '../datos/almacenamiento.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { t } from '../idiomas/idiomas.js';

export function ensenarConsejoUnaVez(claveTexto) {
  const clave = `consejoVisto.${claveTexto}`;
  if (leerDato(clave, false)) return;
  guardarDato(clave, true);
  mostrarAviso(`💡 ${t(claveTexto)}`);
}
