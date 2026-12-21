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
  const textoRol = usuario.rol === ROLES.CANGURO ? 'Cuenta de canguro' : 'Cuenta de familia';

  contenedor.innerHTML = `
    <section class="pantalla pantalla-ajustes">
      <header class="cabecera-pantalla"><h1>Ajustes</h1></header>

      <div class="tarjeta resumen-cuenta">
        ${crearHtmlAvatar(usuario, 'mediano')}
        <div>
          <div class="resumen-cuenta__nombre">${escaparHtml(usuario.nombre)}</div>
          <div class="texto-suave">${textoRol} · ${escaparHtml(usuario.email ?? '')}</div>
        </div>
      </div>

      <section class="seccion">
        <h2 class="titulo-seccion">Cuenta</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonAjustesEditarPerfil', icono: '✏️', texto: 'Editar mi perfil', href: '#/perfil/editar' })}
          ${crearHtmlOpcionAjuste({ id: 'botonCerrarSesion', icono: '🚪', texto: 'Cerrar sesión' })}
          ${crearHtmlOpcionAjuste({ id: 'botonEliminarCuenta', icono: '🗑️', texto: 'Eliminar mi cuenta', detalle: 'Borra tu perfil, tus reseñas y tus chats', esPeligro: true })}
        </div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">Idioma</h2>
        <div class="tarjeta">${crearHtmlSelectorIdioma()}</div>
      </section>

      <section class="seccion">
        <h2 class="titulo-seccion">Pruebas (prototipo)</h2>
        <div class="lista-ajustes">
          ${crearHtmlOpcionAjuste({ id: 'botonRecargarDatosEjemplo', icono: '🧸', texto: 'Recargar perfiles de ejemplo', detalle: 'Vuelve a poner las canguros inventadas' })}
          ${crearHtmlOpcionAjuste({ id: 'botonQuitarDatosEjemplo', icono: '🧹', texto: 'Quitar perfiles de ejemplo' })}
          ${crearHtmlOpcionAjuste({ id: 'botonBorrarTodosLosDatos', icono: '💣', texto: 'Borrar todos los datos', detalle: 'Todas las cuentas de este navegador', esPeligro: true })}
        </div>
      </section>

      <p class="ajustes__version">${NOMBRE_APP} · versión ${VERSION_APP}<br>Hecho con cariño en Menorca 🌊</p>
    </section>`;

  activarSelectorIdioma(contenedor);

  contenedor.querySelector('#botonCerrarSesion').addEventListener('click', () => {
    cerrarSesion();
    mostrarAviso('Sesión cerrada');
    navegarA('iniciar-sesion');
  });

  contenedor.querySelector('#botonEliminarCuenta').addEventListener('click', () => {
    if (!confirm('¿Seguro que quieres eliminar tu cuenta? No se puede deshacer.')) return;
    eliminarResenasDeUsuario(usuario.id);
    eliminarChatsDeUsuario(usuario.id);
    eliminarUsuario(usuario.id);
    cerrarSesion();
    mostrarAviso('Cuenta eliminada');
    navegarA('registro');
  });

  contenedor.querySelector('#botonRecargarDatosEjemplo').addEventListener('click', () => {
    recargarDatosEjemplo();
    mostrarAviso('Perfiles de ejemplo recargados', 'exito');
  });

  contenedor.querySelector('#botonQuitarDatosEjemplo').addEventListener('click', () => {
    quitarDatosEjemplo();
    mostrarAviso('Perfiles de ejemplo quitados');
  });

  contenedor.querySelector('#botonBorrarTodosLosDatos').addEventListener('click', () => {
    if (!confirm('Esto borra TODAS las cuentas, chats y reseñas guardadas en este navegador. ¿Seguir?')) return;
    borrarTodosLosDatos();
    navegarA('registro');
    window.location.reload();
  });
}
