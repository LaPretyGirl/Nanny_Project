/* =========================================================
   CONEXIÓN CON SUPABASE (la base de datos de verdad)
   Todos los archivos de /datos hablan con Supabase a través
   de este "cliente".

   La clave de aquí es la PÚBLICA (publishable): está pensada
   para ir dentro de la web y la puede ver cualquiera. Lo que
   protege los datos son las reglas de seguridad (RLS) de
   supabase/migrations. La clave SECRETA nunca va en la web.
   ========================================================= */

import { createClient } from '../librerias/supabase.js';

export const DIRECCION_SUPABASE = 'https://uyebtpibvelgfkkdwelq.supabase.co';
export const CLAVE_PUBLICA_SUPABASE = 'sb_publishable_reZ2ft0gGYHjm3954zDM0g_4Zltyqna';

export const supabase = createClient(DIRECCION_SUPABASE, CLAVE_PUBLICA_SUPABASE, {
  auth: {
    persistSession: true, // la sesión se recuerda al cerrar el navegador
    autoRefreshToken: true,
    detectSessionInUrl: true, // para el enlace de "confirma tu email"
  },
});

/**
 * Supabase devuelve { data, error }. Esto devuelve data o lanza el error,
 * para poder usar try/catch en las pantallas.
 */
export function comprobarRespuesta({ data, error }) {
  if (error) {
    throw error;
  }
  return data;
}
