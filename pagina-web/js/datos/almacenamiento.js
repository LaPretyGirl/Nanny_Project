/* =========================================================
   ALMACENAMIENTO EN EL NAVEGADOR
   Solo para preferencias de este navegador (ej: el idioma).
   Las cuentas, perfiles, reseñas y chats están en Supabase
   (ver conexionSupabase.js).
   ========================================================= */

const PREFIJO_CLAVES = 'cangur.';

export const CLAVES = {
  IDIOMA: 'idioma',
  // Aspecto (utilidades/aspecto.js). index.html también las lee: si cambias el nombre, cámbialo allí
  TEMA: 'tema',
  TAMANO_LETRA: 'tamanoLetra',
  // Email que ha pedido un código para cambiar la contraseña, y cuándo
  RECUPERACION: 'recuperacion',
  // Al entrar con Google, el rol elegido se guarda aquí mientras se va a Google y se vuelve
  ROL_PENDIENTE_GOOGLE: 'rolPendienteGoogle',
};

/** Lo que guardaba el prototipo antes de tener servidor: ya no se usa */
const CLAVES_ANTIGUAS = ['usuarios', 'sesion', 'resenas', 'chats', 'datosEjemploCargados'];

export function leerDato(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(PREFIJO_CLAVES + clave);
    return texto === null ? valorPorDefecto : JSON.parse(texto);
  } catch {
    return valorPorDefecto;
  }
}

export function guardarDato(clave, valor) {
  localStorage.setItem(PREFIJO_CLAVES + clave, JSON.stringify(valor));
}

export function borrarDato(clave) {
  localStorage.removeItem(PREFIJO_CLAVES + clave);
}

/** Borra los datos de prueba que dejó el prototipo en este navegador */
export function borrarDatosAntiguosDelPrototipo() {
  CLAVES_ANTIGUAS.forEach((clave) => localStorage.removeItem(PREFIJO_CLAVES + clave));
}
