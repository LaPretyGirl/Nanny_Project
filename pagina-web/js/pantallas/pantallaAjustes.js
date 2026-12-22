/* =========================================================
   PANTALLA: AJUSTES (rueda de la barra)
   ========================================================= */

import { obtenerUsuarioActual, cerrarSesion, eliminarCuenta } from '../datos/sesion.js';
import { ROLES, NOMBRE_APP, VERSION_APP } from '../datos/constantes.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

function crearHtmlOpcionAjuste({ id, icono, texto, detalle = '', esPeligro = false, href = '' }) {
  const etiqueta = href ? 'a' : 'button';
  const atributos = href ? `href="${href}"` : 'type="button"';
  return `
    <${etiqueta} ${atributos} id="${id}" class="opcion-ajuste ${esPeligro ? 'opcion-ajuste--peligro' : ''}">
      <span class="opcion-ajuste__icono" aria-hidden="true">${icono}</span>
      <span class="opcion-ajuste__texto">${texto}${detalle ? `<small>${detalle}</small>` : ''}</span>
    </${etiqueta}>`;
}

export function pintarPantallaAjustes(contenedor) {
  const usuario = obtenerUsuarioActual();
  const textoRol = t(usuario.rol === ROLES.CANGURO ? 'ajustes.cuentaCanguro' : 'ajustes.cuentaFamilia');

  contenedor.innerHTML = `
    <section class="pantalla pantalla-ajustes">
      <header class="cabecera-pantalla"><h1>${t('ajustes.titulo')}</h1></header>

      <div class="tarjeta resumen-cuenta">
        ${crearHtmlAvatar(usuario, 'mediano')}
        <div>
          <div class="resumen-cuenta__nombre">${escaparHtml(usuario.nombre)}</div>
          <div class="texto-suave">${textoRol} · ${escaparHtml(usuario.email ?? '')}</div>
        </div>
      </div>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionCuenta')}</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonAjustesEditarPerfil', icono: '✏️', texto: t('ajustes.editarPerfil'), href: '#/perfil/editar' })}
          ${crearHtmlOpcionAjuste({ id: 'botonCerrarSesion', icono: '🚪', texto: t('ajustes.cerrarSesion') })}
          ${crearHtmlOpcionAjuste({ id: 'botonEliminarCuenta', icono: '🗑️', texto: t('ajustes.eliminarCuenta'), detalle: t('ajustes.eliminarCuentaDetalle'), esPeligro: true })}
        </div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionIdioma')}</h2>
        <div class="tarjeta">${crearHtmlSelectorIdioma()}</div>
      </section>

      <p class="ajustes__version">${t('ajustes.version', { app: NOMBRE_APP, version: VERSION_APP })}<br>${t('ajustes.hechoEnMenorca')}</p>
    </section>`;

  activarSelectorIdioma(contenedor);

  const botonCerrarSesion = contenedor.querySelector('#botonCerrarSesion');
  botonCerrarSesion.addEventListener('click', async () => {
    ponerBotonCargando(botonCerrarSesion, true);
    await cerrarSesion();
    mostrarAviso(t('ajustes.sesionCerrada'));
    navegarA('iniciar-sesion');
  });

  const botonEliminarCuenta = contenedor.querySelector('#botonEliminarCuenta');
  botonEliminarCuenta.addEventListener('click', async () => {
    if (!confirm(t('ajustes.confirmarEliminarCuenta'))) return;
    ponerBotonCargando(botonEliminarCuenta, true);
    try {
      await eliminarCuenta();
    } catch {
      ponerBotonCargando(botonEliminarCuenta, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('ajustes.cuentaEliminada'));
    navegarA('registro');
  });
}
