/* =========================================================
   PANTALLA: HE OLVIDADO LA CONTRASEÑA (#/recuperar)
   1. Escribe su email → le llega un código
   2. Escribe el código y la contraseña nueva → entra

   Es un código y no un enlace porque en el iPhone los enlaces se
   abren en Safari, no en la app instalada.
   El email se recuerda un rato: al ir a mirar el correo, el móvil
   puede cerrar la app, y al volver se sigue por el paso 2.
   ========================================================= */

import { enviarCodigoDeRecuperacion, cambiarContrasenaConCodigo } from '../datos/sesion.js';
import { leerDato, guardarDato, borrarDato, CLAVES } from '../datos/almacenamiento.js';
import { crearHtmlCampoContrasena, activarCamposContrasena } from '../componentes/campoContrasena.js';
import {
  marcarCampoConError, limpiarErroresFormulario, enfocarPrimerError, validarCampoEnVivo, mostrarErrorDeCuenta,
} from '../componentes/validacionCampos.js';
import { validarEmail, validarContrasena, LONGITUD_MINIMA_CONTRASENA } from '../logica/validacionCuenta.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

const MINUTOS_QUE_VALE_EL_CODIGO = 60;

function obtenerEmailPendiente() {
  const pendiente = leerDato(CLAVES.RECUPERACION, null);
  const haCaducado = !pendiente || Date.now() - pendiente.enviado > MINUTOS_QUE_VALE_EL_CODIGO * 60_000;
  return haCaducado ? null : pendiente.email;
}

function crearHtmlMarco(contenido) {
  return `
    <section class="pantalla pantalla-registro pantalla-recuperar">
      <a href="#/iniciar-sesion" class="boton-volver registro__volver" aria-label="${t('comun.volver')}">←</a>
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🔑</div>
        <h1 class="registro__titulo">${t('recuperar.titulo')}</h1>
      </header>
      ${contenido}
    </section>`;
}

function pintarPasoEmail(contenedor) {
  contenedor.innerHTML = crearHtmlMarco(`
    <form id="formularioRecuperar" class="formulario" novalidate>
      <fieldset class="formulario__grupo">
        <p>${t('recuperar.explicacion')}</p>
        <label class="campo">
          <span class="campo__etiqueta">${t('campo.email')}</span>
          <input class="campo__entrada" type="email" id="campoEmailRecuperar" autocomplete="email" inputmode="email" placeholder="${t('campo.emailEjemplo')}">
        </label>
      </fieldset>
      <button type="submit" id="botonEnviarCodigo" class="boton boton--principal boton--ancho">${t('recuperar.enviar')}</button>
    </form>`);

  const formulario = contenedor.querySelector('form');
  const campoEmail = formulario.querySelector('#campoEmailRecuperar');
  validarCampoEnVivo(campoEmail, validarEmail);
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const error = validarEmail(campoEmail.value);
    if (error) {
      marcarCampoConError(campoEmail, error);
      enfocarPrimerError(formulario);
      return;
    }
    await enviarCodigo(contenedor, campoEmail.value, formulario.querySelector('#botonEnviarCodigo'), formulario, { email: campoEmail });
  });
}

async function enviarCodigo(contenedor, email, boton, formulario, campos) {
  ponerBotonCargando(boton, true);
  try {
    await enviarCodigoDeRecuperacion(email);
  } catch (error) {
    ponerBotonCargando(boton, false);
    mostrarErrorDeCuenta(formulario, error, campos);
    return;
  }
  guardarDato(CLAVES.RECUPERACION, { email, enviado: Date.now() });
  pintarPasoCodigo(contenedor, email);
  mostrarAviso(t('recuperar.enviado'), 'exito');
}

function pintarPasoCodigo(contenedor, email) {
  contenedor.innerHTML = crearHtmlMarco(`
    <form id="formularioCodigo" class="formulario" novalidate>
      <fieldset class="formulario__grupo">
        <p>${t('recuperar.mira', { email: `<strong>${escaparHtml(email)}</strong>` })}</p>
        <label class="campo">
          <span class="campo__etiqueta">${t('recuperar.codigo')}</span>
          <input class="campo__entrada campo__entrada--codigo" type="text" id="campoCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="12">
        </label>
        ${crearHtmlCampoContrasena({
    id: 'campoContrasenaNueva', etiqueta: t('recuperar.nueva'), autocompletar: 'new-password',
    ayuda: t('campo.contrasenaAyuda', { numero: LONGITUD_MINIMA_CONTRASENA }),
  })}
      </fieldset>
      <button type="submit" id="botonCambiarContrasena" class="boton boton--principal boton--ancho">${t('recuperar.cambiar')}</button>
      <button type="button" id="botonOtroCodigo" class="boton boton--secundario boton--ancho">${t('recuperar.otroCodigo')}</button>
      <button type="button" id="botonOtroEmail" class="boton boton--suave boton--ancho">${t('recuperar.otroEmail')}</button>
    </form>`);

  const formulario = contenedor.querySelector('form');
  const campoCodigo = formulario.querySelector('#campoCodigo');
  const campoContrasena = formulario.querySelector('#campoContrasenaNueva');
  const campos = { codigo: campoCodigo, contrasena: campoContrasena };
  activarCamposContrasena(formulario);
  validarCampoEnVivo(campoContrasena, validarContrasena);

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const codigo = campoCodigo.value.replace(/\D/g, '');
    const errorContrasena = validarContrasena(campoContrasena.value);
    if (codigo.length < 6) marcarCampoConError(campoCodigo, t('recuperar.error.codigoCorto'));
    if (errorContrasena) marcarCampoConError(campoContrasena, errorContrasena);
    if (codigo.length < 6 || errorContrasena) {
      enfocarPrimerError(formulario);
      return;
    }
    const boton = formulario.querySelector('#botonCambiarContrasena');
    ponerBotonCargando(boton, true);
    try {
      await cambiarContrasenaConCodigo({ email, codigo, contrasena: campoContrasena.value });
    } catch (error) {
      ponerBotonCargando(boton, false);
      mostrarErrorDeCuenta(formulario, error, campos);
      return;
    }
    borrarDato(CLAVES.RECUPERACION);
    mostrarAviso(t('recuperar.hecho'), 'exito');
    navegarA('perfil');
  });
  formulario.querySelector('#botonOtroCodigo').addEventListener('click', ({ currentTarget }) => {
    enviarCodigo(contenedor, email, currentTarget, formulario, campos);
  });
  formulario.querySelector('#botonOtroEmail').addEventListener('click', () => {
    borrarDato(CLAVES.RECUPERACION);
    pintarPasoEmail(contenedor);
  });
}

export function pintarPantallaRecuperar(contenedor) {
  const email = obtenerEmailPendiente();
  if (email) pintarPasoCodigo(contenedor, email);
  else pintarPasoEmail(contenedor);
}
