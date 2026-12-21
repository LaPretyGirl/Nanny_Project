/* =========================================================
   BANDERAS (SVG)
   Dibujadas en SVG y no con emojis, porque los emojis de
   banderas no se ven en Windows. Clave = id del idioma.
   ========================================================= */

function crearSvgBandera(ancho, alto, contenido) {
  return `<svg viewBox="0 0 ${ancho} ${alto}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${contenido}</svg>`;
}

export const BANDERAS = {
  // España: rojo, amarillo (doble), rojo
  es: crearSvgBandera(3, 2,
    '<rect width="3" height="2" fill="#c60b1e"/><rect y="0.5" width="3" height="1" fill="#ffc400"/>'),

  // Catalunya / Illes Balears (senyera): 4 barras rojas sobre amarillo
  ca: crearSvgBandera(27, 18,
    '<rect width="27" height="18" fill="#fcdd09"/>' +
      [2, 6, 10, 14].map((y) => `<rect y="${y}" width="27" height="2" fill="#da121a"/>`).join('')),

  // Reino Unido
  en: crearSvgBandera(60, 30,
    '<rect width="60" height="30" fill="#012169"/>' +
      '<path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>' +
      '<path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" stroke-width="2"/>' +
      '<path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/>' +
      '<path d="M30,0 V30 M0,15 H60" stroke="#c8102e" stroke-width="6"/>'),

  // Francia
  fr: crearSvgBandera(3, 2,
    '<rect width="1" height="2" fill="#0055a4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ef4135"/>'),

  // Italia
  it: crearSvgBandera(3, 2,
    '<rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ce2b37"/>'),

  // Alemania
  de: crearSvgBandera(5, 3,
    '<rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#dd0000"/><rect y="2" width="5" height="1" fill="#ffce00"/>'),
};
