/* =========================================================
   SESIÓN Y CUENTAS (Supabase Auth)
   Crear cuenta, iniciar y cerrar sesión, eliminar la cuenta.
   Supabase recuerda la sesión en el navegador.

   "Cuenta" = email y contraseña (en Supabase Auth).
   "Perfil" = nombre, foto, precios... (tabla perfiles, ver usuarios.js).
   ========================================================= */

import { supabase, comprobarRespuesta, DIRECCION_SUPABASE, CLAVE_PUBLICA_SUPABASE } from './conexionSupabase.js';
import {
  obtenerUsuarioPorId, cargarPerfiles, crearPerfilSiFalta, vaciarPerfilesCargados, confirmarRolYCondiciones,
} from './usuarios.js';
import { leerDato, guardarDato, borrarDato, CLAVES } from './almacenamiento.js';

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
 * Error que dice QUÉ campo está mal ('email', 'contrasena' o null si no es de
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

/** ¿Está activado "Entrar con Google" en Supabase? */
async function estaGoogleActivado() {
  try {
    const respuesta = await fetch(`${DIRECCION_SUPABASE}/auth/v1/settings`, { headers: { apikey: CLAVE_PUBLICA_SUPABASE } });
    const ajustes = await respuesta.json();
    return Boolean(ajustes.external?.google);
  } catch {
    return false;
  }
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

/**
 * PLAN B, si la librería de Google no carga: va a la página de Google pasando por
 * Supabase (ahí sale la dirección de Supabase). Al volver, Supabase ya tiene la sesión.
 * rol: el que eligió en la web ('canguro' / 'cliente'), o null si entra desde "Iniciar sesión"
 * (si la cuenta es nueva, se le preguntará después en #/elegir-rol).
 */
export async function iniciarSesionConGoogle(rol = null) {
  if (!(await estaGoogleActivado())) {
    throw traducirErrorDeCuenta({ code: 'google_no_disponible' });
  }
  guardarRolPendiente(rol);
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: obtenerDireccionDeLaWeb() },
  });
  if (error) {
    throw traducirErrorDeCuenta(error);
  }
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

export async function cerrarSesion() {
  await supabase.auth.signOut();
  recordarCuenta(null);
  vaciarPerfilesCargados();
}

async function borrarCertificadosDeLaCuenta(usuarioId) {
  const { data: archivos } = await supabase.storage.from('certificados').list(usuarioId);
  if (archivos?.length) {
    await supabase.storage.from('certificados').remove(archivos.map((archivo) => `${usuarioId}/${archivo.name}`));
  }
}

/** Borra la cuenta, el perfil, la foto, el certificado, las reseñas, los chats y las contrataciones */
export async function eliminarCuenta() {
  if (cuentaConectada) {
    // La foto y el certificado no se borran solos con la cuenta (y que falle no impide seguir)
    await supabase.storage.from('fotos').remove([`${cuentaConectada.id}/perfil.jpg`]);
    await borrarCertificadosDeLaCuenta(cuentaConectada.id);
  }
  comprobarRespuesta(await supabase.rpc('eliminar_mi_cuenta'));
  // La cuenta ya no existe en el servidor: solo hay que olvidar la sesión aquí
  await supabase.auth.signOut({ scope: 'local' });
  recordarCuenta(null);
  vaciarPerfilesCargados();
}
