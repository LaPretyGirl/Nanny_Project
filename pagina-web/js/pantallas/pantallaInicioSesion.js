/* =========================================================
   PANTALLA: INICIO DE SESIÓN
   Con email y contraseña, o con Google. Si con Google se crea
   una cuenta nueva, después se le pregunta si es canguro o
   familia (ver pantallaElegirRol.js).
   ========================================================= */

import { iniciarSesion, iniciarSesionConGoogle } from '../datos/sesion.js';
import { crearHtmlBotonGoogle } from '../componentes/botonGoogle.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { crearHtmlCampoContrasena, activarCamposContrasena } from '../componentes/campoContrasena.js';
import {
  marcarCampoConError, limpiarErroresFormulario, enfocarPrimerError, validarCampoEnVivo, mostrarErrorDeCuenta,
} from '../componentes/validacionCampos.js';
import { validarEmail } from '../logica/validacionCuenta.js';
import { NOMBRE_APP } from '../datos/constantes.js';
import { t } from '../idiomas/idiomas.js';
import { navegarA } from '../utilidades/navegacion.js';

export function pintarPantallaInicioSesion(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${t('inicioSesion.saludo')}</p>
      </header>

      <form id="formularioInicioSesion" class="formulario" novalidate>
        <fieldset class="formulario__grupo">
          <legend>${t('inicioSesion.titulo')}</legend>
          <label class="campo">
            <span class="campo__etiqueta">${t('campo.email')}</span>
            <input class="campo__entrada" type="email" name="email" id="campoEmailInicioSesion"
                   autocomplete="email" inputmode="email" placeholder="${t('campo.emailEjemplo')}">
          </label>
          ${crearHtmlCampoContrasena({ id: 'campoContrasenaInicioSesion', etiqueta: t('campo.contrasena') })}
        </fieldset>
        <button type="submit" id="botonIniciarSesion" class="boton boton--principal boton--ancho">${t('inicioSesion.boton')}</button>
        ${crearHtmlBotonGoogle()}
      </form>

      <p class="registro__pie">
        ${t('inicioSesion.noTienesCuenta')} <a href="#/registro" id="enlaceRegistro">${t('inicioSesion.enlaceRegistro')}</a>
      </p>

      <footer class="registro__idiomas">${crearHtmlSelectorIdioma()}</footer>
    </section>`;

  const formulario = contenedor.querySelector('#formularioInicioSesion');
  const campoEmail = formulario.querySelector('#campoEmailInicioSesion');
  const campoContrasena = formulario.querySelector('#campoContrasenaInicioSesion');

  activarSelectorIdioma(contenedor);
  activarCamposContrasena(formulario);
  validarCampoEnVivo(campoEmail, validarEmail);

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);

    const errorEmail = validarEmail(campoEmail.value);
    const errorContrasena = campoContrasena.value ? null : t('error.contrasenaVacia');
    if (errorEmail) marcarCampoConError(campoEmail, errorEmail);
    if (errorContrasena) marcarCampoConError(campoContrasena, errorContrasena);
    if (errorEmail || errorContrasena) {
      enfocarPrimerError(formulario);
      return;
    }

    const botonIniciarSesion = formulario.querySelector('#botonIniciarSesion');
    ponerBotonCargando(botonIniciarSesion, true);
    try {
      const usuario = await iniciarSesion(campoEmail.value, campoContrasena.value);
      mostrarAviso(t('inicioSesion.bienvenida', { nombre: usuario?.nombre ?? '' }), 'exito');
      navegarA('perfil');
    } catch (error) {
      ponerBotonCargando(botonIniciarSesion, false);
      mostrarErrorDeCuenta(formulario, error, { email: campoEmail, contrasena: campoContrasena });
    }
  });

  const botonGoogle = formulario.querySelector('#botonContinuarGoogle');
  botonGoogle.addEventListener('click', async () => {
    limpiarErroresFormulario(formulario);
    ponerBotonCargando(botonGoogle, true);
    try {
      await iniciarSesionConGoogle(); // la página se va a Google
    } catch (error) {
      ponerBotonCargando(botonGoogle, false);
      mostrarErrorDeCuenta(formulario, error, {});
    }
  });
}
