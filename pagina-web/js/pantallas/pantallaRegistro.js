/* =========================================================
   PANTALLA: REGISTRO
   Paso 1: elegir si eres canguro o buscas canguro.
   Paso 2: rellenar el perfil y crear la cuenta.
   ========================================================= */

import {
  crearHtmlFormularioPerfil, activarFormularioPerfil, leerDatosFormularioPerfil,
  validarCuenta, validarPerfil, mostrarErrorFormulario,
} from '../componentes/formularioPerfil.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { crearUsuario, buscarUsuarioPorEmail } from '../datos/usuarios.js';
import { guardarSesion } from '../datos/sesion.js';
import { ROLES, NOMBRE_APP, LEMA_APP } from '../datos/constantes.js';
import { calcularHashContrasena } from '../utilidades/seguridad.js';
import { navegarA } from '../utilidades/navegacion.js';

export function pintarPantallaRegistro(contenedor) {
  pintarPasoElegirRol(contenedor);
}

/* ---------- Paso 1: elegir rol ---------- */

function pintarPasoElegirRol(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-registro">
      <header class="registro__cabecera">
        <div class="registro__logo" aria-hidden="true">🧸</div>
        <h1 class="registro__titulo">${NOMBRE_APP}</h1>
        <p class="registro__lema">${LEMA_APP}</p>
      </header>

      <h2 class="registro__pregunta">¿Cómo quieres usar la app?</h2>

      <div class="registro__opciones-rol">
        <button type="button" id="botonRolCanguro" class="tarjeta-rol tarjeta-rol--canguro">
          <span class="tarjeta-rol__emoji" aria-hidden="true">🧸</span>
          <span class="tarjeta-rol__texto">
            <strong>Soy canguro</strong>
            <span>Quiero cuidar niños y que las familias me encuentren.</span>
          </span>
        </button>
        <button type="button" id="botonRolCliente" class="tarjeta-rol tarjeta-rol--cliente">
          <span class="tarjeta-rol__emoji" aria-hidden="true">👨‍👩‍👧</span>
          <span class="tarjeta-rol__texto">
            <strong>Busco canguro</strong>
            <span>Quiero encontrar a alguien de confianza para mis hijos.</span>
          </span>
        </button>
      </div>

      <p class="registro__pie">¿Ya tienes cuenta? <a href="#/iniciar-sesion" id="enlaceIniciarSesion">Inicia sesión</a></p>
    </section>`;

  contenedor.querySelector('#botonRolCanguro')
    .addEventListener('click', () => pintarPasoFormulario(contenedor, ROLES.CANGURO));
  contenedor.querySelector('#botonRolCliente')
    .addEventListener('click', () => pintarPasoFormulario(contenedor, ROLES.CLIENTE));
}

/* ---------- Paso 2: formulario ---------- */

function pintarPasoFormulario(contenedor, rol) {
  const titulo = rol === ROLES.CANGURO ? 'Crea tu perfil de canguro' : 'Crea tu perfil de familia';
  contenedor.innerHTML = `
    <section class="pantalla">
      <header class="cabecera-pantalla">
        <button type="button" id="botonVolverElegirRol" class="boton-volver" aria-label="Volver">←</button>
        <h1>${titulo}</h1>
      </header>
      ${crearHtmlFormularioPerfil({ rol, esRegistro: true })}
    </section>`;
  window.scrollTo(0, 0);

  contenedor.querySelector('#botonVolverElegirRol')
    .addEventListener('click', () => pintarPasoElegirRol(contenedor));

  const formulario = contenedor.querySelector('#formularioPerfil');
  activarFormularioPerfil(formulario);
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    registrarUsuario(formulario, rol);
  });
}

async function registrarUsuario(formulario, rol) {
  const email = formulario.querySelector('#campoEmail').value.trim();
  const contrasena = formulario.querySelector('#campoContrasena').value;
  const perfil = leerDatosFormularioPerfil(formulario, rol);

  const error = validarCuenta(email, contrasena)
    ?? (buscarUsuarioPorEmail(email) ? 'Ya existe una cuenta con ese email. Inicia sesión.' : null)
    ?? validarPerfil(perfil, rol);
  if (error) {
    mostrarErrorFormulario(formulario, error);
    return;
  }

  const usuario = crearUsuario({
    ...perfil,
    rol,
    email,
    contrasenaHash: await calcularHashContrasena(contrasena),
  });
  guardarSesion(usuario.id);
  mostrarAviso(`¡Hola, ${usuario.nombre}! Tu cuenta está lista.`, 'exito');
  navegarA('perfil');
}
