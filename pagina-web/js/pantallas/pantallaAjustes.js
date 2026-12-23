/* =========================================================
   PANTALLA: AJUSTES (rueda de la barra)
   ========================================================= */

import { obtenerUsuarioActual, cerrarSesion, eliminarCuenta } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { obtenerIdsBloqueadosPor, desbloquearUsuario } from '../datos/bloqueos.js';
import { ROLES, NOMBRE_APP, VERSION_APP } from '../datos/constantes.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { administra, obtenerCertificadosPendientes } from '../datos/administracion.js';
import { crearHtmlTarjetaCertificado, activarTarjetaCertificado } from '../componentes/tarjetaCertificado.js';
import { preguntar } from '../componentes/dialogo.js';
import { crearHtmlTarjetaNotificaciones, activarTarjetaNotificaciones } from '../componentes/tarjetaNotificaciones.js';
import { crearHtmlSelectorAspecto, activarSelectorAspecto } from '../componentes/selectorAspecto.js';
import { crearHtmlTarjetaInstalarApp, activarTarjetaInstalarApp } from '../componentes/tarjetaInstalarApp.js';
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

/** Personas que he bloqueado, con botón para desbloquear */
function crearHtmlListaBloqueados(usuarioId) {
  const bloqueados = obtenerIdsBloqueadosPor(usuarioId)
    .map((id) => obtenerUsuarioPorId(id) ?? { id, nombre: t('comun.usuarioEliminado') });
  if (bloqueados.length === 0) {
    return `<p class="texto-suave">${t('ajustes.sinBloqueados')}</p>`;
  }
  return bloqueados.map((persona) => `
    <div class="fila-bloqueado">
      ${crearHtmlAvatar(persona, 'pequeno')}
      <span class="fila-bloqueado__nombre">${escaparHtml(persona.nombre)}</span>
      <button type="button" class="boton boton--suave boton--pequeno" data-desbloquear="${escaparHtml(persona.id)}">${t('ajustes.desbloquear')}</button>
    </div>`).join('');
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

      ${administra(usuario.id) ? `
        <section class="seccion">
          <h2 class="titulo-seccion">${t('revision.seccion')}</h2>
          <div class="lista-ajustes">
            ${crearHtmlOpcionAjuste({ id: 'botonRevisarCertificados', icono: '🛡️', texto: t('revision.titulo'), detalle: t('revision.pendientes', { numero: obtenerCertificadosPendientes(usuario.id).length }), href: '#/revisar-certificados' })}
          </div>
        </section>` : ''}

      ${crearHtmlTarjetaNotificaciones()}

      <section class="seccion">
        <h2 class="titulo-seccion">${t('aspecto.titulo')}</h2>
        ${crearHtmlSelectorAspecto()}
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionIdioma')}</h2>
        <div class="tarjeta">${crearHtmlSelectorIdioma()}</div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionAyuda')}</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonAjustesTutorial', icono: '📖', texto: t('tutorial.titulo'), detalle: t('tutorial.ajustesDetalle'), href: '#/tutorial' })}
        </div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionCuenta')}</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonAjustesEditarPerfil', icono: '✏️', texto: t('ajustes.editarPerfil'), href: '#/perfil/editar' })}
          ${crearHtmlOpcionAjuste({ id: 'botonCerrarSesion', icono: '🚪', texto: t('ajustes.cerrarSesion') })}
          ${crearHtmlOpcionAjuste({ id: 'botonEliminarCuenta', icono: '🗑️', texto: t('ajustes.eliminarCuenta'), detalle: t('ajustes.eliminarCuentaDetalle'), esPeligro: true })}
        </div>
      </section>

      ${usuario.rol === ROLES.CANGURO ? crearHtmlTarjetaCertificado(usuario) : ''}

      ${crearHtmlTarjetaInstalarApp()}

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionBloqueados')}</h2>
        <div class="tarjeta lista-bloqueados" id="listaBloqueados">${crearHtmlListaBloqueados(usuario.id)}</div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">${t('ajustes.seccionLegal')}</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonVerPrivacidad', icono: '🔒', texto: t('legal.privacidad.titulo'), href: '#/privacidad' })}
          ${crearHtmlOpcionAjuste({ id: 'botonVerCondiciones', icono: '📜', texto: t('legal.condiciones.titulo'), href: '#/condiciones' })}
        </div>
      </section>

      <p class="ajustes__version">${t('ajustes.version', { app: NOMBRE_APP, version: VERSION_APP })}<br>${t('ajustes.hechoEnMenorca')}</p>
    </section>`;

  activarTarjetaNotificaciones(contenedor);
  if (usuario.rol === ROLES.CANGURO) activarTarjetaCertificado(contenedor, usuario, () => pintarPantallaAjustes(contenedor));
  activarSelectorAspecto(contenedor);
  activarSelectorIdioma(contenedor);

  contenedor.querySelector('#listaBloqueados').addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-desbloquear]');
    if (!boton) return;
    ponerBotonCargando(boton, true);
    try {
      await desbloquearUsuario(usuario.id, boton.dataset.desbloquear);
    } catch {
      ponerBotonCargando(boton, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('ajustes.desbloqueado'), 'exito');
    contenedor.querySelector('#listaBloqueados').innerHTML = crearHtmlListaBloqueados(usuario.id);
  });

  const botonCerrarSesion = contenedor.querySelector('#botonCerrarSesion');
  botonCerrarSesion.addEventListener('click', async () => {
    ponerBotonCargando(botonCerrarSesion, true);
    await cerrarSesion();
    mostrarAviso(t('ajustes.sesionCerrada'));
    navegarA('iniciar-sesion');
  });

  const botonEliminarCuenta = contenedor.querySelector('#botonEliminarCuenta');
  botonEliminarCuenta.addEventListener('click', async () => {
    const seguro = await preguntar({ titulo: t('ajustes.eliminarCuenta'), texto: t('ajustes.confirmarEliminarCuenta'), textoBoton: t('ajustes.eliminarCuenta') });
    if (!seguro) return;
    ponerBotonCargando(botonEliminarCuenta, true);
    try {
      await eliminarCuenta();
    } catch {
      ponerBotonCargando(botonEliminarCuenta, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('ajustes.cuentaEliminada'));
    navegarA('bienvenida');
  });

  return activarTarjetaInstalarApp(contenedor);
}
