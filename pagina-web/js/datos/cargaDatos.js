/* =========================================================
   CARGA DE DATOS
   Antes de pintar una pantalla (con sesión iniciada), el router
   descarga de Supabase lo que las pantallas necesitan:
   perfiles, reseñas y mis chats. Así siempre se ve lo último.
   ========================================================= */

import { cargarPerfiles } from './usuarios.js';
import { cargarResenas } from './resenas.js';
import { cargarChats } from './chats.js';
import { asegurarPerfilDeLaCuenta } from './sesion.js';

export async function cargarDatosDeLaCuenta() {
  await Promise.all([cargarPerfiles(), cargarResenas(), cargarChats()]);
  await asegurarPerfilDeLaCuenta();
}
