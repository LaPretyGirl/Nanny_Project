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
 * Comprueba email y contraseña. Si son correctos guarda la sesión
 * y devuelve el usuario; si no, lanza un error con el motivo.
 */
export async function iniciarSesion(email, contrasena) {
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario || !usuario.contrasenaHash) {
    throw new Error('No hay ninguna cuenta con ese email.');
  }
  const hash = await calcularHashContrasena(contrasena);
  if (hash !== usuario.contrasenaHash) {
    throw new Error('La contraseña no es correcta.');
  }
  guardarSesion(usuario.id);
  return usuario;
}
