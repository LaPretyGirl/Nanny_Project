/* =========================================================
   NAVEGACIÓN
   Cambiar de pantalla desde cualquier parte del código.
   Las rutas usan el "#" de la URL: index.html#/perfil
   ========================================================= */

/** navegarA('chats') → abre la pantalla de chats */
export function navegarA(ruta) {
  window.location.hash = `#/${ruta}`;
}

/** Vuelve a la pantalla anterior; si se entró directamente (sin historial), va a rutaSiNoHayAnterior */
export function volverAtras(rutaSiNoHayAnterior) {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    navegarA(rutaSiNoHayAnterior);
  }
}
