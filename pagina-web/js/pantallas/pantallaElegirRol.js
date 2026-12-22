/* =========================================================
   PANTALLA: ELEGIR ROL (cuentas nuevas de Google)
   #/elegir-rol → quien entra con Google desde "Iniciar sesión"
   sin tener cuenta todavía no ha dicho si es canguro o familia.
   Mientras no lo elija (y acepte las condiciones), el router le
   trae aquí. El rol se elige una sola vez.
   ========================================================= */

import { obtenerUsuarioActual, cerrarSesion } from '../datos/sesion.js';
import { confirmarRolYCondiciones } from '../datos/usuarios.js';
import { ROLES, NOMBRE_APP } from '../datos/constantes.js';
import { crearHtmlCasillaCondiciones } from '../componentes/casillaCondiciones.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import {
  marcarCampoConError, limpiarErroresFormulario, enfocarPrimerError,
} from '../componentes/validacionCampos.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaElegirRol(contenedor) {
  const usuario = obtenerUsuarioActual();

  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${t('elegirRol.hola', { nombre: escaparHtml(usuario.nombre || '') })}</p>
      </header>

      <form id="formularioElegirRol" class="formulario" novalidate>
        <h2 class="registro__pregunta">${t('registro.pregunta')}</h2>
        <div class="registro__opciones-rol campo" id="grupoElegirRol">
          <label class="tarjeta-rol tarjeta-rol--canguro tarjeta-rol--elegible">
            <input type="radio" name="rol" value="${ROLES.CANGURO}" id="opcionRolCanguro">
            <span class="tarjeta-rol__emoji" aria-hidden="true">🧸</span>
            <span class="tarjeta-rol__texto">
              <strong>${t('registro.rolCanguro.titulo')}</strong>
              <span>${t('registro.rolCanguro.texto')}</span>
            </span>
          </label>
          <label class="tarjeta-rol tarjeta-rol--cliente tarjeta-rol--elegible">
            <input type="radio" name="rol" value="${ROLES.CLIENTE}" id="opcionRolCliente">
            <span class="tarjeta-rol__emoji" aria-hidden="true">👨‍👩‍👧</span>
            <span class="tarjeta-rol__texto">
              <strong>${t('registro.rolCliente.titulo')}</strong>
              <span>${t('registro.rolCliente.texto')}</span>
            </span>
          </label>
        </div>
        <p class="campo__ayuda">${t('elegirRol.unaVez')}</p>
        ${crearHtmlCasillaCondiciones()}
        <button type="submit" id="botonConfirmarRol" class="boton boton--principal boton--ancho">${t('elegirRol.boton')}</button>
      </form>

      <p class="registro__pie"><button type="button" id="botonSalirElegirRol" class="boton boton--suave boton--pequeno">${t('elegirRol.salir')}</button></p>
    </section>`;

  const formulario = contenedor.querySelector('#formularioElegirRol');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const rol = new FormData(formulario).get('rol');
    const campoAcepto = formulario.querySelector('#campoAceptoCondiciones');
    if (!rol) marcarCampoConError(formulario.querySelector('#opcionRolCanguro'), t('elegirRol.error'));
    if (!campoAcepto.checked) marcarCampoConError(campoAcepto, t('legal.error.casilla'));
    if (!rol || !campoAcepto.checked) {
      enfocarPrimerError(formulario);
      return;
    }

    const boton = formulario.querySelector('#botonConfirmarRol');
    ponerBotonCargando(boton, true);
    try {
      await confirmarRolYCondiciones(usuario.id, rol);
    } catch {
      ponerBotonCargando(boton, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('registro.cuenta.bienvenida', { nombre: usuario.nombre || '' }), 'exito');
    navegarA('perfil');
  });

  contenedor.querySelector('#botonSalirElegirRol').addEventListener('click', async () => {
    await cerrarSesion();
    navegarA('bienvenida');
  });
}
