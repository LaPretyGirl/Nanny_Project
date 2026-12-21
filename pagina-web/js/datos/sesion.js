/* =========================================================
   SESIÓN
   Quién ha iniciado sesión en este navegador.
   ========================================================= */

import { leerDato, guardarDato, borrarDato, CLAVES } from './almacenamiento.js';
import { obtenerUsuarioPorId, buscarUsuarioPorEmail } from './usuarios.js';
import { calcularHashContrasena } from '../utilidades/seguridad.js';

export function obtenerUsuarioActual() {
  const usuarioId = leerDato(CLAVES.SESION, null);
  return usuarioId ? obtenerUsuarioPorId(usuarioId) : null;
}

export function guardarSesion(usuarioId) {
  guardarDato(CLAVES.SESION, usuarioId);
}

export function cerrarSesion() {
  borrarDato(CLAVES.SESION);
}

/**
 * Error de inicio de sesión que dice QUÉ campo está mal ('email' o 'contrasena'),
 * para poder marcarlo en rojo. claveTraduccion es el texto a mostrar (ver /idiomas).
 */
function crearErrorDeCampo(campo, claveTraduccion) {
  const error = new Error(claveTraduccion);
  error.campo = campo;
  error.claveTraduccion = claveTraduccion;
  return error;
}

/**
 * Comprueba email y contraseña. Si son correctos guarda la sesión
 * y devuelve el usuario; si no, lanza un error de campo.
 */
export async function iniciarSesion(email, contrasena) {
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario || !usuario.contrasenaHash) {
    throw crearErrorDeCampo('email', 'error.cuentaNoExiste');
  }
  const hash = await calcularHashContrasena(contrasena);
  if (hash !== usuario.contrasenaHash) {
    throw crearErrorDeCampo('contrasena', 'error.contrasenaIncorrecta');
  }
  guardarSesion(usuario.id);
  return usuario;
}
