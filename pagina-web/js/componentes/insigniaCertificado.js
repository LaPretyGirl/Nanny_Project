/* =========================================================
   INSIGNIA "CERTIFICADO VERIFICADO"
   Sale en la tarjeta y en el perfil de las canguros que han
   subido el certificado de delitos sexuales y ya se ha revisado.
   No quiere decir que la cuenta esté verificada: en el perfil se puede
   tocar y lo explica.
   ========================================================= */

import { preguntar } from './dialogo.js';
import { t } from '../idiomas/idiomas.js';
import { ESTADOS_CERTIFICADO } from '../datos/certificados.js';

export function tieneCertificadoVerificado(usuario) {
  return usuario?.certificadoEstado === ESTADOS_CERTIFICADO.VERIFICADO;
}

/** sePuedeTocar: false en las tarjetas de la búsqueda, que ya son un enlace entero */
export function crearHtmlInsigniaCertificado(usuario, { sePuedeTocar = false } = {}) {
  if (!tieneCertificadoVerificado(usuario)) {
    return '';
  }
  if (sePuedeTocar) {
    return `<button type="button" class="insignia-certificado" data-explicar-insignia>✅ ${t('certificado.insignia')} ⓘ</button>`;
  }
  return `<span class="insignia-certificado" title="${t('certificado.insigniaExplicacion')}">✅ ${t('certificado.insignia')}</span>`;
}

// Un solo "escuchador" para todas las pantallas donde sale
document.addEventListener('click', (evento) => {
  if (!evento.target.closest('[data-explicar-insignia]')) return;
  preguntar({
    titulo: `✅ ${t('certificado.insigniaExplicacion')}`, texto: t('certificado.insigniaTexto'),
    textoBoton: t('tutorial.acabar'), esPeligro: false, soloInformar: true,
  });
});
