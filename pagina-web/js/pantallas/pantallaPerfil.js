/* =========================================================
   PANTALLA: MI PERFIL
   Primera pestaña de la barra. Muestra tu propio perfil
   tal y como lo verán los demás. Si faltan pasos por completar,
   sale la tarjeta "Completa tu perfil" justo debajo de la cabecera.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { ROLES } from '../datos/constantes.js';
import {
  crearHtmlCabeceraPerfil, crearHtmlFichaCanguro, crearHtmlFichaCliente,
} from '../componentes/fichaPerfil.js';
import { crearHtmlSeccionResenas } from '../componentes/listaResenas.js';
import { crearHtmlTarjetaCompletarPerfil } from '../componentes/tarjetaCompletarPerfil.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaPerfil(contenedor) {
  const usuario = obtenerUsuarioActual();
  const esCanguro = usuario.rol === ROLES.CANGURO;

  contenedor.innerHTML = `
    <section class="pantalla pantalla-perfil">
      ${crearHtmlCabeceraPerfil(usuario)}
      ${crearHtmlTarjetaCompletarPerfil(usuario)}

      <div class="acciones-perfil">
        <a href="#/perfil/editar" id="botonEditarPerfil" class="boton boton--secundario">${t('perfil.editar')}</a>
      </div>

      ${esCanguro ? crearHtmlFichaCanguro(usuario) : crearHtmlFichaCliente(usuario)}
      ${esCanguro ? crearHtmlSeccionResenas(usuario.id, t('perfil.loQueDicenDeTi')) : ''}
    </section>`;
}
