/* =========================================================
   PANTALLA: AJUSTES (rueda de la barra)
   ========================================================= */

import { obtenerUsuarioActual, cerrarSesion } from '../datos/sesion.js';
import { eliminarUsuario } from '../datos/usuarios.js';
import { eliminarResenasDeUsuario } from '../datos/resenas.js';
import { eliminarChatsDeUsuario } from '../datos/chats.js';
import { borrarTodosLosDatos } from '../datos/almacenamiento.js';
import { recargarDatosEjemplo, quitarDatosEjemplo } from '../datos/datosEjemplo.js';
import { ROLES, NOMBRE_APP, VERSION_APP } from '../datos/constantes.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { mostrarAviso } from '../componentes/aviso.js';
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

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionPruebas')}</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonRecargarDatosEjemplo', icono: '🧸', texto: t('ajustes.recargarEjemplos'), detalle: t('ajustes.recargarEjemplosDetalle') })}
          ${crearHtmlOpcionAjuste({ id: 'botonQuitarDatosEjemplo', icono: '🧹', texto: t('ajustes.quitarEjemplos') })}
          ${crearHtmlOpcionAjuste({ id: 'botonBorrarTodosLosDatos', icono: '💣', texto: t('ajustes.borrarTodo'), detalle: t('ajustes.borrarTodoDetalle'), esPeligro: true })}
        </div>
      </section>

      <p class="ajustes__version">${t('ajustes.version', { app: NOMBRE_APP, version: VERSION_APP })}<br>${t('ajustes.hechoEnMenorca')}</p>
    </section>`;

  activarSelectorIdioma(contenedor);

  contenedor.querySelector('#botonCerrarSesion').addEventListener('click', () => {
    cerrarSesion();
    mostrarAviso(t('ajustes.sesionCerrada'));
    navegarA('iniciar-sesion');
  });

  contenedor.querySelector('#botonEliminarCuenta').addEventListener('click', () => {
    if (!confirm(t('ajustes.confirmarEliminarCuenta'))) return;
    eliminarResenasDeUsuario(usuario.id);
    eliminarChatsDeUsuario(usuario.id);
    eliminarUsuario(usuario.id);
    cerrarSesion();
    mostrarAviso(t('ajustes.cuentaEliminada'));
    navegarA('registro');
  });

  contenedor.querySelector('#botonRecargarDatosEjemplo').addEventListener('click', () => {
    recargarDatosEjemplo();
    mostrarAviso(t('ajustes.ejemplosRecargados'), 'exito');
  });

  contenedor.querySelector('#botonQuitarDatosEjemplo').addEventListener('click', () => {
    quitarDatosEjemplo();
    mostrarAviso(t('ajustes.ejemplosQuitados'));
  });

  contenedor.querySelector('#botonBorrarTodosLosDatos').addEventListener('click', () => {
    if (!confirm(t('ajustes.confirmarBorrarTodo'))) return;
    borrarTodosLosDatos();
    navegarA('registro');
    window.location.reload();
  });
}
