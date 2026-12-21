/* =========================================================
   UTILIDADES DE TEXTO
   Escapar HTML, iniciales, fechas y precios.
   ========================================================= */

/**
 * Convierte texto escrito por usuarios en texto seguro para meter en HTML.
 * Usar SIEMPRE que se pinte algo que ha escrito una persona.
 */
export function escaparHtml(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** "Marta Pons" → "MP" */
export function obtenerIniciales(nombre = '') {
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palabra) => palabra[0]?.toUpperCase() ?? '')
    .join('');
  return iniciales || '?';
}

/** 10 → "10 €", 9.5 → "9,5 €" */
export function formatearPrecio(euros) {
  return `${Number(euros).toLocaleString('es-ES', { maximumFractionDigits: 2 })} €`;
}

/** "2026-12-21T..." → "21 dic 2026" */
export function formatearFechaCorta(fechaIso) {
  return new Date(fechaIso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Hoy → "18:42"; otro día → "21 dic" */
export function formatearHoraMensaje(fechaIso) {
  const fecha = new Date(fechaIso);
  const esHoy = fecha.toDateString() === new Date().toDateString();
  if (esHoy) {
    return fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

/** (1, 'reseña', 'reseñas') → "1 reseña"; (3, ...) → "3 reseñas" */
export function pluralizar(cantidad, singular, plural) {
  return `${cantidad} ${cantidad === 1 ? singular : plural}`;
}

/**
 * Saca un nombre provisional del email, para no empezar con el perfil vacío.
 * "marta.pons92@gmail.com" → "Marta Pons". Se puede cambiar en el paso 2.
 */
export function crearNombreDesdeEmail(email = '') {
  return email
    .split('@')[0]
    .replace(/[0-9]+/g, ' ')
    .split(/[\s._+-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase() + palabra.slice(1).toLowerCase())
    .join(' ');
}
