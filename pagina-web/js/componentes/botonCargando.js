/* =========================================================
   BOTÓN CARGANDO
   Mientras se guarda algo en el servidor, el botón se
   desactiva (para no pulsarlo dos veces) y se ve "esperando".
   ========================================================= */

export function ponerBotonCargando(boton, estaCargando) {
  if (!boton) {
    return;
  }
  boton.disabled = estaCargando;
  boton.classList.toggle('boton--cargando', estaCargando);
  boton.setAttribute('aria-busy', String(estaCargando));
}
