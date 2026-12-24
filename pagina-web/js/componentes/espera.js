/* =========================================================
   VENTANA DE ESPERA (la rueda)
   Para lo que tarda unos segundos: que se vea que está trabajando
   y que hay que esperar. No se puede cerrar tocando fuera.

   const cerrar = mostrarEspera({ titulo, texto });
   try { ... } finally { cerrar(); }
   ========================================================= */

import { escaparHtml } from '../utilidades/texto.js';

export function mostrarEspera({ titulo, texto = '' }) {
  const ventana = document.createElement('dialog');
  ventana.className = 'dialogo espera';
  ventana.setAttribute('aria-labelledby', 'tituloEspera');
  ventana.innerHTML = `
    <div class="dialogo__contenido" role="status">
      <div class="espera__rueda" aria-hidden="true"></div>
      <h2 id="tituloEspera" tabindex="-1">${escaparHtml(titulo)}</h2>
      ${texto ? `<p>${escaparHtml(texto)}</p>` : ''}
    </div>`;
  ventana.addEventListener('cancel', (evento) => evento.preventDefault());
  document.body.append(ventana);
  ventana.showModal();
  return () => {
    ventana.close();
    ventana.remove();
  };
}
