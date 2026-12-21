/* =========================================================
   NAVEGACIÓN
   Cambiar de pantalla desde cualquier parte del código.
   Las rutas usan el "#" de la URL: index.html#/perfil
   ========================================================= */

/** navegarA('chats') → abre la pantalla de chats */
export function navegarA(ruta) {
  window.location.hash = `#/${ruta}`;
}
