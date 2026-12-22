/* =========================================================
   DIÁLOGO (ventana de "¿seguro?")
   Sustituye al confirm() del navegador: algunos móviles y apps
   instaladas no lo enseñan, y el botón parecía no hacer nada.

   await preguntar({ titulo, texto, textoBoton })          → true / false
   await preguntar({ ..., campo: { etiqueta, ejemplo } })  → lo escrito / null
     (con campo, es obligatorio escribir algo)
   await preguntar({ ..., soloInformar: true })            → un solo botón
   ========================================================= */

import { marcarCampoConError, limpiarErrorCampo } from './validacionCampos.js';
import { escaparHtml } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';

export function preguntar({ titulo, texto = '', textoBoton, textoNo = t('dialogo.volver'), esPeligro = true, campo = null, soloInformar = false }) {
  const dialogo = document.createElement('dialog');
  dialogo.className = 'dialogo';
  dialogo.setAttribute('aria-labelledby', 'tituloDialogo');
  dialogo.innerHTML = `
    <form class="dialogo__contenido" novalidate>
      <h2 id="tituloDialogo">${escaparHtml(titulo)}</h2>
      ${texto ? `<p>${escaparHtml(texto)}</p>` : ''}
      ${campo ? `
        <label class="campo">
          <span class="campo__etiqueta">${escaparHtml(campo.etiqueta)}</span>
          <textarea class="campo__entrada" id="campoDialogo" maxlength="${campo.maximo ?? 400}" placeholder="${escaparHtml(campo.ejemplo ?? '')}"></textarea>
        </label>` : ''}
      <div class="dialogo__botones">
        ${soloInformar ? '' : `<button type="button" id="botonDialogoNo" class="boton boton--secundario">${escaparHtml(textoNo)}</button>`}
        <button type="submit" id="botonDialogoSi" class="boton ${esPeligro ? 'boton--peligro' : 'boton--principal'}">${escaparHtml(textoBoton)}</button>
      </div>
    </form>`;
  document.body.append(dialogo);

  return new Promise((resolver) => {
    let respuesta = campo ? null : false;
    const entrada = dialogo.querySelector('#campoDialogo');
    const cerrar = () => dialogo.close();

    dialogo.querySelector('form').addEventListener('submit', (evento) => {
      evento.preventDefault();
      if (entrada && !entrada.value.trim()) {
        marcarCampoConError(entrada, campo.error);
        entrada.focus();
        return;
      }
      respuesta = entrada ? entrada.value.trim() : true;
      cerrar();
    });
    entrada?.addEventListener('input', () => limpiarErrorCampo(entrada));
    dialogo.querySelector('#botonDialogoNo')?.addEventListener('click', cerrar);
    // Si se cambia de pantalla (botón "atrás" del móvil), se cierra sin hacer nada
    window.addEventListener('hashchange', cerrar);
    dialogo.addEventListener('close', () => {
      window.removeEventListener('hashchange', cerrar);
      dialogo.remove();
      resolver(respuesta);
    });
    dialogo.showModal();
  });
}
