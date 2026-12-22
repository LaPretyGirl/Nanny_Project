/* =========================================================
   DENUNCIAS (tabla "denuncias" de Supabase)
   Cualquiera puede denunciar a otra persona. Las denuncias
   NO se ven en la web: se revisan desde el panel de Supabase
   (Table Editor → denuncias). Ver supabase/README.md.
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';

export async function enviarDenuncia({ denuncianteId, denunciadoId, motivo, detalle }) {
  comprobarRespuesta(await supabase.from('denuncias').insert({
    denunciante_id: denuncianteId,
    denunciado_id: denunciadoId,
    motivo,
    detalle: detalle.trim(),
  }));
}
