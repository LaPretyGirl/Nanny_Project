/* =========================================================
   CERTIFICADO DE DELITOS DE NATURALEZA SEXUAL
   Obligatorio en España para trabajar con menores. La canguro
   lo sube (el PDF original del Ministerio) a la carpeta PRIVADA "certificados":
   solo ella y quien administra (administracion.js) pueden verlo,
   y se borra en cuanto se revisa.

   Estados (columna certificado_estado del perfil):
   null         → no lo ha subido
   'pendiente'  → subido, falta revisarlo
   'verificado' → revisado y correcto (sale la insignia ✅)
   'rechazado'  → no era válido: tiene que subir otro
   'caducado'   → ha pasado un año: tiene que subir otro
   Nada más subirlo se intenta verificar solo (api/verificar-certificado.js).
   Si no se puede, lo revisa una persona.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { guardarFilaDelPerfil } from './usuarios.js';

export const CARPETA_CERTIFICADOS = 'certificados';

export const ESTADOS_CERTIFICADO = {
  PENDIENTE: 'pendiente',
  VERIFICADO: 'verificado',
  RECHAZADO: 'rechazado',
  CADUCADO: 'caducado',
};

/** Solo PDF: una foto o un escaneo pierden la firma digital y no se pueden comprobar solos */
export const TIPOS_ARCHIVO_CERTIFICADO = ['application/pdf'];
export const TAMANO_MAXIMO_CERTIFICADO = 5 * 1024 * 1024; // 5 MB

/** Devuelve la clave del error si el archivo no vale, o null si vale */
export function validarArchivoCertificado(archivo) {
  if (!archivo || !TIPOS_ARCHIVO_CERTIFICADO.includes(archivo.type)) {
    return 'error.certificadoTipo';
  }
  if (archivo.size > TAMANO_MAXIMO_CERTIFICADO) {
    return 'error.certificadoGrande';
  }
  return null;
}

/** Sube el certificado y lo deja "pendiente" de revisar */
export async function subirCertificado(usuarioId, archivo) {
  const ruta = `${usuarioId}/certificado.pdf`;
  // Si antes subió otro con otro nombre (ej: una foto), se borra para no dejar dos
  const { data: anteriores } = await supabase.storage.from(CARPETA_CERTIFICADOS).list(usuarioId);
  const sobrantes = (anteriores ?? []).map((anterior) => `${usuarioId}/${anterior.name}`).filter((otra) => otra !== ruta);
  if (sobrantes.length) {
    await supabase.storage.from(CARPETA_CERTIFICADOS).remove(sobrantes);
  }

  comprobarRespuesta(await supabase.storage
    .from(CARPETA_CERTIFICADOS)
    .upload(ruta, archivo, { upsert: true, contentType: archivo.type }));

  return guardarFilaDelPerfil(usuarioId, {
    certificado_archivo: ruta,
    certificado_estado: ESTADOS_CERTIFICADO.PENDIENTE,
  });
}

/** Pide que se verifique solo. Devuelve { valido, motivo }; si no se puede preguntar, motivo null */
export async function verificarCertificadoSolo() {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const respuesta = await fetch('/api/verificar-certificado', {
      method: 'POST', headers: { Authorization: `Bearer ${session.access_token}` },
    });
    return respuesta.ok ? await respuesta.json() : { valido: false, motivo: null };
  } catch {
    return { valido: false, motivo: null };
  }
}

/* ---------- Caducidad: 1 año desde que se verificó (la quita Supabase: revisar_caducidades) ---------- */

function sumarMeses(fechaSinHora, meses) {
  const fecha = new Date(`${fechaSinHora}T00:00`);
  fecha.setMonth(fecha.getMonth() + meses);
  return fecha;
}

export function obtenerCaducidad(usuario) {
  return usuario.certificadoRevisadoEn ? sumarMeses(usuario.certificadoRevisadoEn, 12) : null;
}

export function haPasadoMedioAno(usuario) {
  return usuario.certificadoEstado === ESTADOS_CERTIFICADO.VERIFICADO
    && Boolean(usuario.certificadoRevisadoEn) && sumarMeses(usuario.certificadoRevisadoEn, 6) <= new Date();
}
