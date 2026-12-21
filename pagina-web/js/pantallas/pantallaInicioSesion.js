/* =========================================================
   PANTALLA: INICIO DE SESIÓN
   ========================================================= */

import { iniciarSesion } from '../datos/sesion.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { NOMBRE_APP } from '../datos/constantes.js';
import { navegarA } from '../utilidades/navegacion.js';

export function pintarPantallaInicioSesion(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">¡Qué bien verte otra vez!</p>
      </header>

      <form id="formularioInicioSesion" class="formulario" novalidate>
        <fieldset class="formulario__grupo">
          <legend>Inicia sesión</legend>
          <label class="campo">
            <span class="campo__etiqueta">Email</span>
            <input class="campo__entrada" type="email" name="email" id="campoEmailInicioSesion" autocomplete="email" required>
          </label>
          <label class="campo">
            <span class="campo__etiqueta">Contraseña</span>
            <input class="campo__entrada" type="password" name="contrasena" id="campoContrasenaInicioSesion"
                   autocomplete="current-password" required>
          </label>
        </fieldset>
        <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
        <button type="submit" id="botonIniciarSesion" class="boton boton--principal boton--ancho">Entrar</button>
      </form>

      <p class="registro__pie">¿No tienes cuenta? <a href="#/registro" id="enlaceRegistro">Regístrate</a></p>
    </section>`;

  const formulario = contenedor.querySelector('#formularioInicioSesion');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const email = formulario.querySelector('#campoEmailInicioSesion').value;
    const contrasena = formulario.querySelector('#campoContrasenaInicioSesion').value;
    const mensajeError = formulario.querySelector('#mensajeErrorFormulario');

    try {
      const usuario = await iniciarSesion(email, contrasena);
      mostrarAviso(`¡Hola de nuevo, ${usuario.nombre}!`, 'exito');
      navegarA('perfil');
    } catch (error) {
      mensajeError.textContent = error.message;
      mensajeError.hidden = false;
    }
  });
}
