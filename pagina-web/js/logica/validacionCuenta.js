/* =========================================================
   VALIDACIÓN DE CUENTA (email y contraseña)
   Cada función devuelve el texto del error (ya traducido)
   o null si el valor es correcto.
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

export const LONGITUD_MINIMA_CONTRASENA = 6;

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarEmail(email) {
  const emailLimpio = email.trim();
  if (!emailLimpio) return t('error.emailVacio');
  if (!FORMATO_EMAIL.test(emailLimpio)) return t('error.emailInvalido');
  return null;
}

export function validarContrasena(contrasena) {
  if (!contrasena) return t('error.contrasenaVacia');
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    return t('error.contrasenaCorta', { numero: LONGITUD_MINIMA_CONTRASENA });
  }
  return null;
}
