/* =========================================================
   CERTIFICADO DE DELITOS DE NATURALEZA SEXUAL
   Obligatorio en España para trabajar con menores. La canguro
   lo sube (PDF o foto) a la carpeta PRIVADA "certificados":
   solo ella y quien administra (administracion.js) pueden verlo,
   y se borra en cuanto se revisa.

   Estados (columna certificado_estado del perfil):
   null         → no lo ha subido
   'pendiente'  → subido, falta revisarlo
   'verificado' → revisado y correcto (sale la insignia ✅)
   'rechazado'  → no era válido: tiene que subir otro
   Solo quien revisa puede poner "verificado" o "rechazado".
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { guardarFilaDelPerfil } from './usuarios.js';

export const CARPETA_CERTIFICADOS = 'certificados';

export const ESTADOS_CERTIFICADO = {
  PENDIENTE: 'pendiente',
  VERIFICADO: 'verificado',
  RECHAZADO: 'rechazado',
};

export const TIPOS_ARCHIVO_CERTIFICADO = ['application/pdf', 'image/jpeg', 'image/png'];
export const TAMANO_MAXIMO_CERTIFICADO = 5 * 1024 * 1024; // 5 MB

const EXTENSIONES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };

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
  const ruta = `${usuarioId}/certificado.${EXTENSIONES[archivo.type]}`;
  // Si antes subió otro con distinta extensión (pdf ↔ jpg), se borra para no dejar dos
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
