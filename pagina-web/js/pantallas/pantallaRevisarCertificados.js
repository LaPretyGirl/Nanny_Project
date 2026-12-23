/* =========================================================
   PANTALLA: REVISAR CERTIFICADOS (#/revisar-certificados)
   Solo para quien administra Cangur. Se abre desde Ajustes.
   Aquí solo llegan los que no se han podido verificar solos.
   Al decidir, el archivo se borra para siempre.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  administra, obtenerCertificadosPendientes, obtenerMotivosRevision, crearEnlaceCertificado, revisarCertificado,
} from '../datos/administracion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { preguntar } from '../componentes/dialogo.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { actualizarNumerosAvisos } from '../componentes/barraNavegacion.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

/** Aquí se comprueba el código "SD:…" del certificado */
const WEB_DEL_MINISTERIO = 'https://www.mjusticia.gob.es/ciudadania/tramites/verificacion-descarga-certificados-delitos-naturaleza-sexual';

function crearHtmlPersona(persona) {
  return `
    <article class="tarjeta revision-certificado" data-persona="${persona.id}">
      <header class="revision-certificado__persona">
        ${crearHtmlAvatar(persona, 'pequeno')}
        <div><strong>${escaparHtml(persona.nombre)}</strong>
          ${persona.edad ? `<p class="texto-suave">${t('perfil.edadAnos', { edad: persona.edad })}</p>` : ''}</div>
      </header>
      <p class="revision-certificado__motivo" hidden></p>
      <a class="boton boton--suave" data-ver-archivo target="_blank" rel="noopener noreferrer" aria-disabled="true">📄 ${t('comun.cargando')}</a>
      <div class="revision-certificado__botones">
        <button type="button" class="boton boton--principal" data-decision="si">✓ ${t('revision.valido')}</button>
        <button type="button" class="boton boton--peligro" data-decision="no">✕ ${t('revision.noValido')}</button>
      </div>
    </article>`;
}

export function pintarPantallaRevisarCertificados(contenedor) {
  const usuario = obtenerUsuarioActual();
  if (!administra(usuario.id)) {
    navegarA('ajustes');
    return;
  }
  const pendientes = obtenerCertificadosPendientes(usuario.id);

  contenedor.innerHTML = `
    <section class="pantalla">
      <header class="cabecera-pantalla">
        <a href="#/ajustes" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t('revision.titulo')}</h1>
      </header>
      ${pendientes.length ? `
        <section class="tarjeta">
          <h2 class="titulo-seccion">${t('revision.como')}</h2>
          <ol class="revision-certificado__pasos">
            ${t('revision.pasos').split('\n').map((paso) => `<li>${paso}</li>`).join('')}
          </ol>
          <a href="${WEB_DEL_MINISTERIO}" target="_blank" rel="noopener noreferrer" id="enlaceMinisterio">🔎 ${t('revision.ministerio')}</a>
        </section>
        <div class="lista-contrataciones" id="listaRevision">${pendientes.map(crearHtmlPersona).join('')}</div>
        <p class="campo__ayuda">🔒 ${t('revision.seBorra')}</p>`
    : `<div class="estado-vacio"><div class="estado-vacio__emoji">✅</div>${t('revision.vacio')}</div>`}
    </section>`;

  obtenerMotivosRevision().then((motivos) => contenedor.querySelectorAll('[data-persona]').forEach((tarjeta) => {
    const motivo = motivos[tarjeta.dataset.persona];
    const linea = tarjeta.querySelector('.revision-certificado__motivo');
    linea.hidden = !motivo;
    if (motivo) linea.textContent = `⚠️ ${t(`certificado.motivo.${motivo}`)}`;
  }));

  contenedor.querySelectorAll('[data-persona]').forEach(async (tarjeta) => {
    const enlace = tarjeta.querySelector('[data-ver-archivo]');
    const url = await crearEnlaceCertificado(tarjeta.dataset.persona).catch(() => null);
    enlace.textContent = `📄 ${t(url ? 'revision.ver' : 'revision.sinArchivo')}`;
    if (url) {
      enlace.href = url;
      enlace.removeAttribute('aria-disabled');
    } else {
      // Sin haberlo visto no se puede dar por bueno
      tarjeta.querySelector('[data-decision="si"]').disabled = true;
    }
  });

  contenedor.querySelector('#listaRevision')?.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-decision]');
    if (!boton) return;
    const persona = obtenerUsuarioPorId(boton.closest('[data-persona]').dataset.persona);
    const esValido = boton.dataset.decision === 'si';
    const seguro = await preguntar({
      titulo: t(esValido ? 'revision.confirmarSi' : 'revision.confirmarNo', { nombre: persona.nombre }),
      texto: t('revision.seBorra'),
      textoBoton: t(esValido ? 'revision.valido' : 'revision.noValido'),
      esPeligro: !esValido,
    });
    if (!seguro) return;
    ponerBotonCargando(boton, true);
    try {
      await revisarCertificado(persona.id, esValido);
    } catch {
      ponerBotonCargando(boton, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('revision.hecho'), 'exito');
    actualizarNumerosAvisos();
    pintarPantallaRevisarCertificados(contenedor);
  });
}
