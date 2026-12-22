/* =========================================================
   FOTOS DE PERFIL
   Se guardan en Supabase Storage, carpeta "fotos/<id de la cuenta>/".
   En el perfil solo se guarda la dirección (URL) de la foto.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';

const CARPETA_FOTOS = 'fotos';

/** Convierte "data:image/jpeg;base64,..." (lo que da el formulario) en un archivo */
async function convertirDataUrlEnArchivo(dataUrl) {
  const respuesta = await fetch(dataUrl);
  return respuesta.blob();
}

export function esFotoNuevaSinSubir(foto) {
  return typeof foto === 'string' && foto.startsWith('data:');
}

/** Sube la foto y devuelve su dirección pública */
export async function subirFotoDePerfil(usuarioId, dataUrl) {
  const archivo = await convertirDataUrlEnArchivo(dataUrl);
  const ruta = `${usuarioId}/perfil.jpg`;

  comprobarRespuesta(await supabase.storage
    .from(CARPETA_FOTOS)
    .upload(ruta, archivo, { upsert: true, contentType: 'image/jpeg' }));

  const { data } = supabase.storage.from(CARPETA_FOTOS).getPublicUrl(ruta);
  // "?v=..." para que el navegador no enseñe la foto vieja guardada en caché
  return `${data.publicUrl}?v=${Date.now()}`;
}
