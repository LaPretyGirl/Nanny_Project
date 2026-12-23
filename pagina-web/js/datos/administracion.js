/* =========================================================
   ADMINISTRACIÓN: revisar certificados
   Solo para las cuentas de la tabla "administradores" de Supabase
   (se añaden desde su panel). Supabase vuelve a comprobarlo todo:
   esconder la pantalla no es lo que da la seguridad.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { obtenerUsuarios, cargarPerfiles } from './usuarios.js';
import { CARPETA_CERTIFICADOS, ESTADOS_CERTIFICADO } from './certificados.js';

const SEGUNDOS_ENLACE = 300; // el enlace para ver el archivo caduca a los 5 minutos

/** Se pregunta una vez por cuenta: { usuarioId, esAdmin } */
let respuestaGuardada = { usuarioId: null, esAdmin: false };

export async function cargarAdministracion() {
  const { data } = await supabase.auth.getSession();
  const usuarioId = data.session?.user.id ?? null;
  if (respuestaGuardada.usuarioId === usuarioId) return;
  const { data: esAdmin, error } = await supabase.rpc('es_administrador');
  if (!error) respuestaGuardada = { usuarioId, esAdmin: esAdmin === true };
}

export function administra(usuarioId) {
  return respuestaGuardada.esAdmin && respuestaGuardada.usuarioId === usuarioId;
}

/** Canguros con el certificado por revisar (vacío si no administras; el tuyo no lo puedes revisar tú) */
export function obtenerCertificadosPendientes(usuarioId) {
  if (!administra(usuarioId)) return [];
  return obtenerUsuarios().filter(
    (usuario) => usuario.certificadoEstado === ESTADOS_CERTIFICADO.PENDIENTE && usuario.id !== usuarioId,
  );
}

/** persona → por qué no se ha podido verificar solo */
export async function obtenerMotivosRevision() {
  const { data } = await supabase.from('certificados_revision').select('persona_id, motivo');
  return Object.fromEntries((data ?? []).map((fila) => [fila.persona_id, fila.motivo]));
}

async function obtenerRutas(personaId) {
  const archivos = comprobarRespuesta(await supabase.storage.from(CARPETA_CERTIFICADOS).list(personaId));
  return archivos.map((archivo) => `${personaId}/${archivo.name}`);
}

/** Enlace temporal para ver el archivo, o null si no hay */
export async function crearEnlaceCertificado(personaId) {
  const [ruta] = await obtenerRutas(personaId);
  if (!ruta) return null;
  return comprobarRespuesta(
    await supabase.storage.from(CARPETA_CERTIFICADOS).createSignedUrl(ruta, SEGUNDOS_ENLACE),
  ).signedUrl;
}

/** Borra el archivo y apunta la decisión (Supabase no la acepta si el archivo sigue ahí) */
export async function revisarCertificado(personaId, esValido) {
  const rutas = await obtenerRutas(personaId);
  if (rutas.length) {
    comprobarRespuesta(await supabase.storage.from(CARPETA_CERTIFICADOS).remove(rutas));
  }
  comprobarRespuesta(await supabase.rpc('revisar_certificado', { persona: personaId, es_valido: esValido }));
  await cargarPerfiles();
}
