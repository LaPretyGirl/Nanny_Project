/* =========================================================
   ALMACENAMIENTO
   Capa única que guarda y lee datos. Ahora usa localStorage
   (el navegador). Cuando tengamos servidor, solo habrá que
   cambiar este archivo y los de /datos, no las pantallas.
   ========================================================= */

const PREFIJO_CLAVES = 'cangur.';

export const CLAVES = {
  USUARIOS: 'usuarios',
  SESION: 'sesion',
  RESENAS: 'resenas',
  CHATS: 'chats',
  DATOS_EJEMPLO_CARGADOS: 'datosEjemploCargados',
  IDIOMA: 'idioma',
};

export function leerDato(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(PREFIJO_CLAVES + clave);
    return texto === null ? valorPorDefecto : JSON.parse(texto);
  } catch {
    return valorPorDefecto;
  }
}

export function guardarDato(clave, valor) {
  localStorage.setItem(PREFIJO_CLAVES + clave, JSON.stringify(valor));
}

export function borrarDato(clave) {
  localStorage.removeItem(PREFIJO_CLAVES + clave);
}

/** Borra todo lo de la app (no toca otros datos del navegador) */
export function borrarTodosLosDatos() {
  Object.values(CLAVES).forEach(borrarDato);
}

/** Crea un identificador único, ej: generarId('usr') → "usr_lq2k3a9x7f" */
export function generarId(prefijo) {
  return `${prefijo}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
