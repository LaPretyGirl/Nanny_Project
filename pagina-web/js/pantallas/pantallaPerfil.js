/* =========================================================
   PANTALLA: MI PERFIL
   Primera pestaña de la barra. Muestra tu propio perfil
   tal y como lo verán los demás.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { ROLES } from '../datos/constantes.js';
import {
  crearHtmlCabeceraPerfil, crearHtmlFichaCanguro, crearHtmlFichaCliente,
} from '../componentes/fichaPerfil.js';
import { crearHtmlSeccionResenas } from '../componentes/listaResenas.js';

export function pintarPantallaPerfil(contenedor) {
  const usuario = obtenerUsuarioActual();
  const esCanguro = usuario.rol === ROLES.CANGURO;

  contenedor.innerHTML = `
    <section class="pantalla pantalla-perfil">
      ${crearHtmlCabeceraPerfil(usuario)}

      <div class="acciones-perfil">
        <a href="#/perfil/editar" id="botonEditarPerfil" class="boton boton--secundario">✏️ Editar mi perfil</a>
      </div>

      ${esCanguro ? crearHtmlFichaCanguro(usuario) : crearHtmlFichaCliente(usuario)}
      ${esCanguro ? crearHtmlSeccionResenas(usuario.id, 'Lo que dicen de ti') : ''}
    </section>`;
}
