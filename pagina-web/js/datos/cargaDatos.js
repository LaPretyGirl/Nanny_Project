/* =========================================================
   CARGA DE DATOS
   Antes de pintar una pantalla (con sesión iniciada), el router
   descarga de Supabase lo que las pantallas necesitan:
   perfiles, reseñas, mis chats, mis contrataciones, bloqueos
   y favoritos.
   Así siempre se ve lo último.
   ========================================================= */

import { cargarPerfiles } from './usuarios.js';
import { cargarResenas } from './resenas.js';
import { cargarChats } from './chats.js';
import { cargarContrataciones } from './contrataciones.js';
import { cargarBloqueos } from './bloqueos.js';
import { cargarFavoritos } from './favoritos.js';
import { cargarAdministracion } from './administracion.js';
import { cargarNotificaciones } from './notificaciones.js';
import { asegurarPerfilDeLaCuenta } from './sesion.js';

export async function cargarDatosDeLaCuenta() {
  await Promise.all([
    cargarPerfiles(), cargarResenas(), cargarChats(), cargarContrataciones(), cargarBloqueos(), cargarFavoritos(),
    cargarAdministracion(), cargarNotificaciones(),
  ]);
  await asegurarPerfilDeLaCuenta();
}
