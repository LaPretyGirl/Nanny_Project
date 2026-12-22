/* =========================================================
   PANTALLA: EDITAR PERFIL
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { actualizarUsuario } from '../datos/usuarios.js';
import {
  crearHtmlFormularioPerfil, activarFormularioPerfil, leerDatosFormularioPerfil,
  validarPerfil, mostrarErrorFormulario,
} from '../componentes/formularioPerfil.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaEditarPerfil(contenedor) {
  const usuario = obtenerUsuarioActual();

  contenedor.innerHTML = `
    <section class="pantalla">
      <header class="cabecera-pantalla">
        <a href="#/ajustes" id="botonVolverAjustes" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t('editarPerfil.titulo')}</h1>
      </header>
      ${crearHtmlFormularioPerfil({ usuario, rol: usuario.rol })}
    </section>`;

  const formulario = contenedor.querySelector('#formularioPerfil');
  activarFormularioPerfil(formulario);
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const perfil = leerDatosFormularioPerfil(formulario, usuario.rol);
    const error = validarPerfil(perfil, usuario.rol);
    if (error) {
      mostrarErrorFormulario(formulario, error);
      return;
    }
    // Guardar el formulario completo cuenta como pasos 2 y 3 hechos
    const botonGuardar = formulario.querySelector('#botonGuardarPerfil');
    ponerBotonCargando(botonGuardar, true);
    try {
      await actualizarUsuario(usuario.id, { ...perfil, pasosPerfil: { informacion: true, extra: true } });
    } catch {
      ponerBotonCargando(botonGuardar, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('editarPerfil.guardado'), 'exito');
    navegarA('perfil');
  });
}
