/* =========================================================
   UTILIDADES DE SEGURIDAD
   ⚠️ PROTOTIPO: mientras no haya servidor, las cuentas se guardan
   en el navegador. Aun así nunca guardamos la contraseña tal cual,
   solo su "huella" (hash SHA-256). Con el servidor real esto se
   hará allí, con sal y un algoritmo más lento (bcrypt/argon2).
   ========================================================= */

export async function calcularHashContrasena(contrasena) {
  const bytes = new TextEncoder().encode(contrasena);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
