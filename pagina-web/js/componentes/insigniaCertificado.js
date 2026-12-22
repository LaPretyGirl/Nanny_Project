/* =========================================================
   INSIGNIA "CERTIFICADO VERIFICADO"
   Sale en la tarjeta y en el perfil de las canguros que han
   subido el certificado de delitos sexuales y ya se ha revisado.
   ========================================================= */

import { t } from '../idiomas/idiomas.js';
import { ESTADOS_CERTIFICADO } from '../datos/certificados.js';

export function tieneCertificadoVerificado(usuario) {
  return usuario?.certificadoEstado === ESTADOS_CERTIFICADO.VERIFICADO;
}

export function crearHtmlInsigniaCertificado(usuario) {
  if (!tieneCertificadoVerificado(usuario)) {
    return '';
  }
  return `<span class="insignia-certificado" title="${t('certificado.insigniaExplicacion')}">✅ ${t('certificado.insignia')}</span>`;
}
