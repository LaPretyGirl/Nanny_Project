/* =========================================================
   TARJETA "¿PRIMERA VEZ AQUÍ?" (Mi perfil)
   Ofrece el tutorial hasta que lo acabas o dices que no.
   Siempre se puede volver a ver desde Ajustes.
   ========================================================= */

import { leerDato, guardarDato } from '../datos/almacenamiento.js';
import { t } from '../idiomas/idiomas.js';

const claveTutorialVisto = (usuarioId) => `tutorialVisto.${usuarioId}`;

export function marcarTutorialVisto(usuarioId) {
  guardarDato(claveTutorialVisto(usuarioId), true);
}

export function crearHtmlTarjetaTutorial(usuarioId) {
  if (leerDato(claveTutorialVisto(usuarioId), false)) return '';
  return `
    <section class="tarjeta tarjeta-tutorial" id="tarjetaTutorial">
      <strong>👋 ${t('tutorial.invitacion')}</strong>
      <div class="tarjeta-tutorial__botones">
        <a href="#/tutorial" id="botonVerTutorial" class="boton boton--principal boton--pequeno">${t('tutorial.invitacionSi')}</a>
        <button type="button" id="botonNoTutorial" class="boton boton--secundario boton--pequeno">${t('tutorial.invitacionNo')}</button>
      </div>
    </section>`;
}

export function activarTarjetaTutorial(contenedor, usuarioId) {
  contenedor.querySelector('#botonNoTutorial')?.addEventListener('click', () => {
    marcarTutorialVisto(usuarioId);
    contenedor.querySelector('#tarjetaTutorial').remove();
  });
}
