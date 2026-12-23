/* =========================================================
   SESIÓN Y CUENTAS (Supabase Auth)
   Crear cuenta, iniciar y cerrar sesión, eliminar la cuenta.
   Supabase recuerda la sesión en el navegador.

   "Cuenta" = email y contraseña (en Supabase Auth).
   "Perfil" = nombre, foto, precios... (tabla perfiles, ver usuarios.js).
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import {
  obtenerUsuarioPorId, cargarPerfiles, crearPerfilSiFalta, vaciarPerfilesCargados, confirmarRolYCondiciones,
} from './usuarios.js';
import { leerDato, guardarDato, borrarDato, CLAVES } from './almacenamiento.js';
import { olvidarNotificacionesDeEsteMovil } from './notificaciones.js';
import { pararAvisosEnDirecto } from './avisosEnDirecto.js';
import { vaciarChatsCargados } from './chats.js';

/** La cuenta con sesión iniciada: { id, email, datosRegistro: { rol, nombre } } o null */
let cuentaConectada = null;

function recordarCuenta(sesion) {
  const cuenta = sesion?.user;
  cuentaConectada = cuenta
    ? { id: cuenta.id, email: cuenta.email ?? '', datosRegistro: cuenta.user_metadata ?? {} }
    : null;
}

/** Se llama una vez al arrancar la web: recupera la sesión guardada */
export async function prepararSesion() {
  const { data } = await supabase.auth.getSession();
  recordarCuenta(data.session);
  // Se entera de los cambios (otra pestaña cierra sesión, se renueva la sesión...)
  supabase.auth.onAuthStateChange((_evento, sesion) => recordarCuenta(sesion));
}

export function hayCuentaConectada() {
  return Boolean(cuentaConectada);
}

/** El perfil de quien ha iniciado sesión, con su email. null si no hay sesión */
export function obtenerUsuarioActual() {
  if (!cuentaConectada) {
    return null;
  }
  const perfil = obtenerUsuarioPorId(cuentaConectada.id);
  return perfil ? { ...perfil, email: cuentaConectada.email } : null;
}

/**
 * Se llama tras descargar los perfiles:
 * - crea el perfil si falta (no debería pasar: lo crea Supabase al registrarse)
 * - si acaba de volver de Google con un rol ya elegido (y las condiciones aceptadas), lo guarda
 */
export async function asegurarPerfilDeLaCuenta() {
  if (!cuentaConectada) {
    return;
  }
  await crearPerfilSiFalta(cuentaConectada.id, cuentaConectada.datosRegistro);

  const rolPendiente = leerDato(CLAVES.ROL_PENDIENTE_GOOGLE, null);
  if (rolPendiente) {
    borrarDato(CLAVES.ROL_PENDIENTE_GOOGLE);
    if (obtenerUsuarioPorId(cuentaConectada.id)?.rolConfirmado === false) {
      await confirmarRolYCondiciones(cuentaConectada.id, rolPendiente);
    }
  }
}

/** ¿Hay que preguntarle si es canguro o familia? (cuentas nuevas de Google) */
export function faltaElegirRol() {
  return obtenerUsuarioActual()?.rolConfirmado === false;
}

/* ---------- Errores ---------- */

/**
 * Error que dice QUÉ campo está mal ('email', 'contrasena', 'codigo' o null si no es de
 * ningún campo), para poder marcarlo en rojo. claveTraduccion es el texto a mostrar.
 */
function crearErrorDeCampo(campo, claveTraduccion) {
  const error = new Error(claveTraduccion);
  error.campo = campo;
  error.claveTraduccion = claveTraduccion;
  return error;
}

/** Código de error de Supabase → [campo, texto] */
const ERRORES_DE_CUENTA = {
  user_already_exists: ['email', 'error.emailRepetido'],
  email_exists: ['email', 'error.emailRepetido'],
  email_address_invalid: ['email', 'error.emailInvalido'],
  email_not_confirmed: ['email', 'error.emailSinConfirmar'],
  invalid_credentials: ['contrasena', 'error.credencialesIncorrectas'],
  weak_password: ['contrasena', 'error.contrasenaDebil'],
  same_password: ['contrasena', 'recuperar.error.misma'],
  otp_expired: ['codigo', 'recuperar.error.codigo'],
  // El correo de Supabase aún no está preparado (ver supabase/README.md → Correo de Cangur)
  email_address_not_authorized: [null, 'recuperar.error.correo'],
  over_email_send_rate_limit: [null, 'error.demasiadosIntentos'],
  google_no_disponible: [null, 'error.googleNoDisponible'],
  over_request_rate_limit: [null, 'error.demasiadosIntentos'],
};

function traducirErrorDeCuenta(error) {
  const [campo, claveTraduccion] = ERRORES_DE_CUENTA[error?.code] ?? [null, 'error.conexion'];
  return crearErrorDeCampo(campo, claveTraduccion);
}

/** Adónde vuelve la persona al pulsar el enlace de "confirma tu email" */
function obtenerDireccionDeLaWeb() {
  return window.location.origin + window.location.pathname;
}

/* ---------- Acciones ---------- */

/**
 * Crea la cuenta. Supabase crea el perfil solo, con este rol y nombre.
 * Devuelve { necesitaConfirmarEmail } (true si Supabase pide confirmar el email antes de entrar).
 */
export async function registrarCuenta({ email, contrasena, rol, nombre }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password: contrasena,
    // acepta_condiciones: la casilla de "tengo 18 años y acepto las condiciones" es obligatoria
    options: { data: { rol, nombre, acepta_condiciones: true }, emailRedirectTo: obtenerDireccionDeLaWeb() },
  });
  if (error) {
    throw traducirErrorDeCuenta(error);
  }
  // Si hay que confirmar el email y ese email ya existía, Supabase no da error
  // pero devuelve una cuenta "vacía" (sin identidades): es un email repetido.
  if (data.user && !data.session && data.user.identities?.length === 0) {
    throw crearErrorDeCampo('email', 'error.emailRepetido');
  }
  recordarCuenta(data.session);
  return { necesitaConfirmarEmail: !data.session };
}

function guardarRolPendiente(rol) {
  if (rol) {
    guardarDato(CLAVES.ROL_PENDIENTE_GOOGLE, rol);
  } else {
    borrarDato(CLAVES.ROL_PENDIENTE_GOOGLE);
  }
}

/**
 * Entrar (o crear la cuenta) con el token que da la ventana de Google (ver botonGoogle.js).
 * rol: el que eligió en "Crear cuenta", o null si entra desde "Iniciar sesión".
 * El rol se guarda al cargar los datos (asegurarPerfilDeLaCuenta).
 */
export async function iniciarSesionConTokenDeGoogle({ token, nonce, rol = null }) {
  guardarRolPendiente(rol);
  const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'google', token, nonce });
  if (error) {
    borrarDato(CLAVES.ROL_PENDIENTE_GOOGLE);
    throw traducirErrorDeCuenta(error);
  }
  recordarCuenta(data.session);
}

/** Comprueba email y contraseña. Si son correctos devuelve el usuario; si no, lanza un error de campo */
export async function iniciarSesion(email, contrasena) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password: contrasena,
  });
  if (error) {
    throw traducirErrorDeCuenta(error);
  }
  recordarCuenta(data.session);
  await cargarPerfiles();
  await asegurarPerfilDeLaCuenta();
  return obtenerUsuarioActual();
}

/** Manda un código al email. Si no hay ninguna cuenta con ese email, Supabase no lo dice (por privacidad) */
export async function enviarCodigoDeRecuperacion(email) {
  codigoAceptado = null;
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
  if (error?.status >= 500) {
    throw crearErrorDeCampo(null, 'recuperar.error.correo'); // el servidor contesta, pero no puede enviar
  }
  if (error) {
    throw traducirErrorDeCuenta(error);
  }
}

/** El código solo sirve una vez: si falla la contraseña (ej: muy fácil), no hay que volver a comprobarlo */
let codigoAceptado = null;

/** Comprueba el código, cambia la contraseña y deja la sesión iniciada solo en este móvil */
export async function cambiarContrasenaConCodigo({ email, codigo, contrasena }) {
  if (codigoAceptado !== codigo) {
    const { data, error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codigo, type: 'recovery' });
    if (error) {
      throw traducirErrorDeCuenta(error);
    }
    codigoAceptado = codigo;
    recordarCuenta(data.session);
  }
  const { error } = await supabase.auth.updateUser({ password: contrasena });
  if (error) {
    throw traducirErrorDeCuenta(error);
  }
  codigoAceptado = null;
  // Por si alguien más había entrado en la cuenta
  await supabase.auth.signOut({ scope: 'others' });
}

/** Al salir: deja de escuchar avisos y borra de memoria lo de esta cuenta */
function olvidarDatosDeLaCuenta() {
  pararAvisosEnDirecto();
  recordarCuenta(null);
  vaciarPerfilesCargados();
  vaciarChatsCargados();
}

export async function cerrarSesion() {
  await olvidarNotificacionesDeEsteMovil();
  await supabase.auth.signOut();
  olvidarDatosDeLaCuenta();
}

async function borrarCertificadosDeLaCuenta(usuarioId) {
  const { data: archivos } = await supabase.storage.from('certificados').list(usuarioId);
  if (archivos?.length) {
    await supabase.storage.from('certificados').remove(archivos.map((archivo) => `${usuarioId}/${archivo.name}`));
  }
}

/** Borra la cuenta, el perfil, la foto, el certificado, las reseñas, los chats y las contrataciones */
export async function eliminarCuenta() {
  await olvidarNotificacionesDeEsteMovil();
  if (cuentaConectada) {
    // La foto y el certificado no se borran solos con la cuenta (y que falle no impide seguir)
    await supabase.storage.from('fotos').remove([`${cuentaConectada.id}/perfil.jpg`]);
    await borrarCertificadosDeLaCuenta(cuentaConectada.id);
  }
  comprobarRespuesta(await supabase.rpc('eliminar_mi_cuenta'));
  // La cuenta ya no existe en el servidor: solo hay que olvidar la sesión aquí
  await supabase.auth.signOut({ scope: 'local' });
  olvidarDatosDeLaCuenta();
}
