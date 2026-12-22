/* =========================================================
   PANTALLA: REGISTRO
   #/registro            → elegir si eres canguro o buscas canguro
   #/registro/canguro    → crear la cuenta (solo email y contraseña)
   #/registro/cliente    → crear la cuenta (solo email y contraseña)

   También se puede crear con Google (ver botonGoogle.js).
   En los dos casos hay que marcar "tengo 18 años y acepto las condiciones".

   El resto del perfil se completa después, por pasos,
   desde la pantalla de perfil (ver pantallaCompletarPerfil.js).
   ========================================================= */

import { crearHtmlSelectorIdioma, activarSelectorIdioma } from '../componentes/selectorIdioma.js';
import { crearHtmlCampoContrasena, activarCamposContrasena } from '../componentes/campoContrasena.js';
import {
  marcarCampoConError, limpiarErroresFormulario, limpiarErrorCampo, enfocarPrimerError, validarCampoEnVivo,
  mostrarErrorDeCuenta,
} from '../componentes/validacionCampos.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { validarEmail, validarContrasena, LONGITUD_MINIMA_CONTRASENA } from '../logica/validacionCuenta.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { registrarCuenta, iniciarSesionConGoogle } from '../datos/sesion.js';
import { crearHtmlBotonGoogle } from '../componentes/botonGoogle.js';
import { crearHtmlCasillaCondiciones } from '../componentes/casillaCondiciones.js';
import { ROLES, NOMBRE_APP } from '../datos/constantes.js';
import { t } from '../idiomas/idiomas.js';
import { crearNombreDesdeEmail } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';

/** Banderas al pie de las pantallas de entrada */
function crearHtmlPieIdiomas() {
  return `<footer class="registro__idiomas">${crearHtmlSelectorIdioma()}</footer>`;
}

/* ---------- #/registro: elegir rol ---------- */

export function pintarPantallaRegistro(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${t('app.lema')}</p>
      </header>

      <h2 class="registro__pregunta">${t('registro.pregunta')}</h2>

      <div class="registro__opciones-rol">
        <a href="#/registro/${ROLES.CANGURO}" id="botonRolCanguro" class="tarjeta-rol tarjeta-rol--canguro">
          <span class="tarjeta-rol__emoji" aria-hidden="true">🧸</span>
          <span class="tarjeta-rol__texto">
            <strong>${t('registro.rolCanguro.titulo')}</strong>
            <span>${t('registro.rolCanguro.texto')}</span>
          </span>
        </a>
        <a href="#/registro/${ROLES.CLIENTE}" id="botonRolCliente" class="tarjeta-rol tarjeta-rol--cliente">
          <span class="tarjeta-rol__emoji" aria-hidden="true">👨‍👩‍👧</span>
          <span class="tarjeta-rol__texto">
            <strong>${t('registro.rolCliente.titulo')}</strong>
            <span>${t('registro.rolCliente.texto')}</span>
          </span>
        </a>
      </div>

      <p class="registro__pie">
        ${t('registro.yaTienesCuenta')} <a href="#/iniciar-sesion" id="enlaceIniciarSesion">${t('registro.enlaceIniciarSesion')}</a>
      </p>

      ${crearHtmlPieIdiomas()}
    </section>`;

  activarSelectorIdioma(contenedor);
}

/* ---------- #/registro/canguro y #/registro/cliente: crear cuenta ---------- */

export function pintarPantallaRegistroCuenta(contenedor, rol) {
  const titulo = t(rol === ROLES.CANGURO ? 'registro.cuenta.tituloCanguro' : 'registro.cuenta.tituloCliente');

  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="cabecera-pantalla">
        <a href="#/registro" id="botonVolverElegirRol" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${titulo}</h1>
      </header>
      <p class="texto-suave">${t('registro.cuenta.explicacion')}</p>

      <form id="formularioCrearCuenta" class="formulario" novalidate>
        <fieldset class="formulario__grupo">
          <label class="campo">
            <span class="campo__etiqueta">${t('campo.email')}</span>
            <input class="campo__entrada" type="email" name="email" id="campoEmail" autocomplete="email"
                   inputmode="email" placeholder="${t('campo.emailEjemplo')}">
          </label>
          ${crearHtmlCampoContrasena({
            id: 'campoContrasena',
            etiqueta: t('campo.contrasena'),
            ayuda: t('campo.contrasenaAyuda', { numero: LONGITUD_MINIMA_CONTRASENA }),
            autocompletar: 'new-password',
          })}
        </fieldset>
        ${crearHtmlCasillaCondiciones()}
        <button type="submit" id="botonCrearCuenta" class="boton boton--principal boton--ancho">${t('registro.cuenta.boton')}</button>
        ${crearHtmlBotonGoogle()}
      </form>

      <p class="registro__pie">
        ${t('registro.yaTienesCuenta')} <a href="#/iniciar-sesion" id="enlaceIniciarSesion">${t('registro.enlaceIniciarSesion')}</a>
      </p>

      ${crearHtmlPieIdiomas()}
    </section>`;

  const formulario = contenedor.querySelector('#formularioCrearCuenta');
  const campoEmail = formulario.querySelector('#campoEmail');
  const campoContrasena = formulario.querySelector('#campoContrasena');

  activarSelectorIdioma(contenedor);
  activarCamposContrasena(formulario);
  validarCampoEnVivo(campoEmail, validarEmail);
  validarCampoEnVivo(campoContrasena, validarContrasena);

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    crearCuenta(formulario, rol);
  });

  const campoAcepto = formulario.querySelector('#campoAceptoCondiciones');
  campoAcepto.addEventListener('change', () => campoAcepto.checked && limpiarErrorCampo(campoAcepto));

  // --- Crear la cuenta con Google (también hay que aceptar las condiciones) ---
  const botonGoogle = formulario.querySelector('#botonContinuarGoogle');
  botonGoogle.addEventListener('click', async () => {
    limpiarErroresFormulario(formulario);
    if (!comprobarCasillaCondiciones(formulario)) return;
    ponerBotonCargando(botonGoogle, true);
    try {
      await iniciarSesionConGoogle(rol); // la página se va a Google
    } catch (error) {
      ponerBotonCargando(botonGoogle, false);
      mostrarErrorDeCuenta(formulario, error, {});
    }
  });
}

/** Marca en rojo la casilla de 18 años / condiciones si no está marcada */
function comprobarCasillaCondiciones(formulario) {
  const campoAcepto = formulario.querySelector('#campoAceptoCondiciones');
  if (campoAcepto.checked) return true;
  marcarCampoConError(campoAcepto, t('legal.error.casilla'));
  enfocarPrimerError(formulario);
  return false;
}

async function crearCuenta(formulario, rol) {
  const campoEmail = formulario.querySelector('#campoEmail');
  const campoContrasena = formulario.querySelector('#campoContrasena');
  const botonCrearCuenta = formulario.querySelector('#botonCrearCuenta');
  const email = campoEmail.value.trim();
  const contrasena = campoContrasena.value;

  // Se comprueban los dos campos a la vez, para marcar en rojo todo lo que falte
  limpiarErroresFormulario(formulario);
  const errorEmail = validarEmail(email);
  const errorContrasena = validarContrasena(contrasena);
  if (errorEmail) marcarCampoConError(campoEmail, errorEmail);
  if (errorContrasena) marcarCampoConError(campoContrasena, errorContrasena);
  if (errorEmail || errorContrasena) {
    enfocarPrimerError(formulario);
    return;
  }
  if (!comprobarCasillaCondiciones(formulario)) return;

  const nombre = crearNombreDesdeEmail(email);
  ponerBotonCargando(botonCrearCuenta, true);
  try {
    const { necesitaConfirmarEmail } = await registrarCuenta({ email, contrasena, rol, nombre });
    if (necesitaConfirmarEmail) {
      mostrarAviso(t('registro.cuenta.confirmaEmail', { email }), 'exito');
      navegarA('iniciar-sesion');
      return;
    }
    mostrarAviso(nombre ? t('registro.cuenta.bienvenida', { nombre }) : t('registro.cuenta.bienvenidaSinNombre'), 'exito');
    navegarA('perfil');
  } catch (error) {
    ponerBotonCargando(botonCrearCuenta, false);
    mostrarErrorDeCuenta(formulario, error, { email: campoEmail, contrasena: campoContrasena });
  }
}
