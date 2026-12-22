/* =========================================================
   TARJETA DEL CERTIFICADO (solo canguros, en "Mi perfil")
   Explica qué es el certificado de delitos de naturaleza
   sexual, en qué estado está el suyo y deja subirlo.
   ========================================================= */

import { subirCertificado, validarArchivoCertificado, ESTADOS_CERTIFICADO } from '../datos/certificados.js';
import { mostrarAviso } from './aviso.js';
import { t } from '../idiomas/idiomas.js';

const ENLACE_PEDIR_CERTIFICADO = 'https://sede.mjusticia.gob.es/es/tramites/certificado-registro-central';

/** Estado → [emoji, clave del texto, variante de color] */
const ASPECTO_POR_ESTADO = {
  sinSubir: ['📄', 'certificado.estado.sinSubir', 'mantequilla'],
  [ESTADOS_CERTIFICADO.PENDIENTE]: ['⏳', 'certificado.estado.pendiente', 'cielo'],
  [ESTADOS_CERTIFICADO.VERIFICADO]: ['✅', 'certificado.estado.verificado', 'aguamarina'],
  [ESTADOS_CERTIFICADO.RECHAZADO]: ['⚠️', 'certificado.estado.rechazado', 'rosa'],
};

export function crearHtmlTarjetaCertificado(usuario) {
  const estado = usuario.certificadoEstado ?? 'sinSubir';
  const [emoji, claveEstado, variante] = ASPECTO_POR_ESTADO[estado] ?? ASPECTO_POR_ESTADO.sinSubir;
  const yaVerificado = estado === ESTADOS_CERTIFICADO.VERIFICADO;

  return `
    <section class="tarjeta tarjeta-certificado tarjeta-certificado--${variante}" id="tarjetaCertificado">
      <h2 class="titulo-seccion">🛡️ ${t('certificado.titulo')}</h2>
      <p class="tarjeta-certificado__estado">${emoji} ${t(claveEstado)}</p>
      ${yaVerificado ? '' : `
        <p class="texto-suave">${t('certificado.explicacion')}
          <a href="${ENLACE_PEDIR_CERTIFICADO}" target="_blank" rel="noopener">${t('certificado.comoPedirlo')}</a></p>`}
      ${yaVerificado ? '' : `<p class="campo__ayuda">💡 ${t('certificado.codigo')}</p>`}
      <label class="boton ${yaVerificado ? 'boton--suave' : 'boton--secundario'} boton--pequeno" id="botonSubirCertificado">
        📎 ${t(usuario.certificadoEstado ? 'certificado.subirOtro' : 'certificado.subir')}
        <input type="file" id="campoCertificado" accept="application/pdf,image/jpeg,image/png" hidden>
      </label>
      <p class="campo__ayuda">${t('certificado.privado')}</p>
    </section>`;
}

/** alTerminar: se llama tras subirlo (para volver a pintar la pantalla) */
export function activarTarjetaCertificado(contenedor, usuario, alTerminar) {
  const campoCertificado = contenedor.querySelector('#campoCertificado');
  const botonSubir = contenedor.querySelector('#botonSubirCertificado');
  campoCertificado?.addEventListener('change', async () => {
    const archivo = campoCertificado.files[0];
    const claveError = validarArchivoCertificado(archivo);
    if (claveError) {
      mostrarAviso(t(claveError), 'error');
      return;
    }
    botonSubir.classList.add('boton--cargando');
    try {
      await subirCertificado(usuario.id, archivo);
    } catch {
      botonSubir.classList.remove('boton--cargando');
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('certificado.subido'), 'exito');
    alTerminar();
  });
}
