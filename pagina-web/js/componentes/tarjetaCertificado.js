/* =========================================================
   TARJETA DEL CERTIFICADO (solo canguros)
   En Ajustes está siempre; en "Mi perfil" solo mientras hay algo
   que hacer (sin subir, no válido, caducado...).
   Explica qué es el certificado de delitos de naturaleza
   sexual, en qué estado está el suyo y deja subirlo.
   ========================================================= */

import {
  subirCertificado, verificarCertificadoSolo, validarArchivoCertificado, obtenerCaducidad, haPasadoMedioAno, ESTADOS_CERTIFICADO,
} from '../datos/certificados.js';
import { cargarPerfiles } from '../datos/usuarios.js';
import { leerDato, guardarDato } from '../datos/almacenamiento.js';
import { formatearFechaCorta } from '../utilidades/texto.js';
import { preguntar } from './dialogo.js';
import { mostrarEspera } from './espera.js';
import { mostrarAviso } from './aviso.js';
import { t } from '../idiomas/idiomas.js';

const ENLACE_PEDIR_CERTIFICADO = 'https://sede.mjusticia.gob.es/es/tramites/certificado-registro-central';

/** Estado → [emoji, clave del texto, variante de color] */
const ASPECTO_POR_ESTADO = {
  sinSubir: ['📄', 'certificado.estado.sinSubir', 'mantequilla'],
  [ESTADOS_CERTIFICADO.PENDIENTE]: ['⏳', 'certificado.estado.pendiente', 'cielo'],
  [ESTADOS_CERTIFICADO.VERIFICADO]: ['✅', 'certificado.estado.verificado', 'aguamarina'],
  [ESTADOS_CERTIFICADO.RECHAZADO]: ['⚠️', 'certificado.estado.rechazado', 'rosa'],
  [ESTADOS_CERTIFICADO.CADUCADO]: ['⏰', 'certificado.estado.caducado', 'rosa'],
};

export function crearHtmlTarjetaCertificado(usuario) {
  const estado = usuario.certificadoEstado ?? 'sinSubir';
  const [emoji, claveEstado, variante] = ASPECTO_POR_ESTADO[estado] ?? ASPECTO_POR_ESTADO.sinSubir;
  const yaVerificado = estado === ESTADOS_CERTIFICADO.VERIFICADO;

  return `
    <section class="tarjeta tarjeta-certificado tarjeta-certificado--${variante}" id="tarjetaCertificado">
      <h2 class="titulo-seccion">🛡️ ${t('certificado.titulo')}</h2>
      <p class="tarjeta-certificado__estado">${emoji} ${t(claveEstado)}</p>
      ${yaVerificado && obtenerCaducidad(usuario) ? `<p>${t('certificado.validoHasta', { fecha: formatearFechaCorta(obtenerCaducidad(usuario)) })}</p>` : ''}
      ${yaVerificado ? '' : `
        <p class="texto-suave">${t('certificado.explicacion')}
          <a href="${ENLACE_PEDIR_CERTIFICADO}" target="_blank" rel="noopener">${t('certificado.comoPedirlo')}</a></p>`}
      ${yaVerificado ? '' : `<p class="campo__ayuda">💡 ${t('certificado.codigo')}</p>`}
      <label class="boton ${yaVerificado ? 'boton--suave' : 'boton--secundario'} boton--pequeno" id="botonSubirCertificado">
        📎 ${t(usuario.certificadoEstado ? 'certificado.subirOtro' : 'certificado.subir')}
        <input type="file" id="campoCertificado" accept="application/pdf" hidden>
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
    const cerrarEspera = mostrarEspera({ titulo: t('certificado.comprobando'), texto: t('certificado.comprobandoTexto') });
    let resultado;
    try {
      await subirCertificado(usuario.id, archivo);
      resultado = await verificarCertificadoSolo();
      await cargarPerfiles();
    } catch {
      botonSubir.classList.remove('boton--cargando');
      campoCertificado.value = ''; // para poder volver a elegir el mismo archivo
      mostrarAviso(t('error.conexion'), 'error');
      return;
    } finally {
      cerrarEspera();
    }
    if (resultado.valido) {
      mostrarAviso(t('certificado.verificadoSolo'), 'exito');
    } else {
      await preguntar({
        titulo: t('certificado.aMano'),
        texto: `${resultado.motivo ? `${t(`certificado.motivo.${resultado.motivo}`)}\n\n` : ''}${t('certificado.aManoTexto')}`,
        textoBoton: t('tutorial.acabar'), esPeligro: false, soloInformar: true,
      });
    }
    alTerminar();
  });
}

/* ---------- En "Mi perfil" ---------- */

const claveRecordatorio = (usuario) => `medioAnoVisto.${usuario.id}.${usuario.certificadoRevisadoEn}`;

/** Verificado: nada (la insignia ya sale arriba), salvo el recordatorio de medio año */
export function crearHtmlCertificadoEnPerfil(usuario) {
  if (usuario.certificadoEstado !== ESTADOS_CERTIFICADO.VERIFICADO) return crearHtmlTarjetaCertificado(usuario);
  if (!haPasadoMedioAno(usuario) || leerDato(claveRecordatorio(usuario), false)) return '';
  return `
    <section class="tarjeta tarjeta-tutorial" id="recordatorioCertificado">
      <strong>⏰ ${t('certificado.medioAno', { fecha: formatearFechaCorta(obtenerCaducidad(usuario)) })}</strong>
      <div class="tarjeta-tutorial__botones">
        <a href="#/ajustes" class="boton boton--principal boton--pequeno">${t('certificado.renovar')}</a>
        <button type="button" id="botonRecordatorioVisto" class="boton boton--secundario boton--pequeno">${t('tutorial.acabar')}</button>
      </div>
    </section>`;
}

export function activarCertificadoEnPerfil(contenedor, usuario, alTerminar) {
  activarTarjetaCertificado(contenedor, usuario, alTerminar);
  contenedor.querySelector('#botonRecordatorioVisto')?.addEventListener('click', () => {
    guardarDato(claveRecordatorio(usuario), true);
    contenedor.querySelector('#recordatorioCertificado').remove();
  });
}
