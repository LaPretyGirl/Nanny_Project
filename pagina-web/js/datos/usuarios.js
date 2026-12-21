/* =========================================================
   USUARIOS
   Crear, leer, actualizar y eliminar cuentas.

   Forma de un usuario:
   {
     id, rol ('canguro' | 'cliente'), email, contrasenaHash,
     nombre, edad, genero, pueblo, foto, descripcion, idiomas[],
     fechaRegistro, esEjemplo,
     // Solo canguros:
     experienciaAnos, vehiculos[], zonas[], disponibilidad[],
     tarifas: [{ edadMinima, edadMaxima, precioHora }],
     // Solo clientes:
     edadesNinos
   }
   ========================================================= */

import { leerDato, guardarDato, generarId, CLAVES } from './almacenamiento.js';
import { ROLES } from './constantes.js';

export function obtenerUsuarios() {
  return leerDato(CLAVES.USUARIOS, []);
}

function guardarUsuarios(usuarios) {
  guardarDato(CLAVES.USUARIOS, usuarios);
}

export function obtenerUsuarioPorId(usuarioId) {
  return obtenerUsuarios().find((usuario) => usuario.id === usuarioId) ?? null;
}

export function buscarUsuarioPorEmail(email) {
  const emailNormalizado = email.trim().toLowerCase();
  return obtenerUsuarios().find((usuario) => usuario.email === emailNormalizado) ?? null;
}

export function obtenerCanguros() {
  return obtenerUsuarios().filter((usuario) => usuario.rol === ROLES.CANGURO);
}

export function crearUsuario(datosUsuario) {
  const usuario = {
    ...datosUsuario,
    id: generarId('usr'),
    email: datosUsuario.email?.trim().toLowerCase() ?? null,
    fechaRegistro: new Date().toISOString(),
  };
  guardarUsuarios([...obtenerUsuarios(), usuario]);
  return usuario;
}

export function actualizarUsuario(usuarioId, cambios) {
  const usuarios = obtenerUsuarios().map((usuario) =>
    usuario.id === usuarioId ? { ...usuario, ...cambios } : usuario,
  );
  guardarUsuarios(usuarios);
  return obtenerUsuarioPorId(usuarioId);
}

export function eliminarUsuario(usuarioId) {
  guardarUsuarios(obtenerUsuarios().filter((usuario) => usuario.id !== usuarioId));
}

/** Guarda varios usuarios a la vez (lo usan los datos de ejemplo) */
export function anadirUsuarios(nuevosUsuarios) {
  guardarUsuarios([...obtenerUsuarios(), ...nuevosUsuarios]);
}

export function eliminarUsuariosDeEjemplo() {
  guardarUsuarios(obtenerUsuarios().filter((usuario) => !usuario.esEjemplo));
}
