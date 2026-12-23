/* =========================================================
   CONSTANTES
   Listas fijas de la app: pueblos, idiomas, disponibilidad...
   Para añadir una opción nueva, basta con añadirla aquí (y su
   texto en /idiomas/traducciones, salvo los pueblos).
   El "id" se guarda en los datos; el "texto" es lo que se ve,
   ya traducido al idioma elegido.
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

export const NOMBRE_APP = 'Cangur';
export const VERSION_APP = '0.14.0';

/** Edad mínima para usar la app (canguros y familias). También lo comprueba Supabase. */
export const EDAD_MINIMA = 18;

export const ROLES = {
  CANGURO: 'canguro',
  CLIENTE: 'cliente',
};

/**
 * Crea una opción cuyo texto se traduce cada vez que se lee.
 * opcionTraducible('ingles', 'opciones.idioma') → { id: 'ingles', texto: t('opciones.idioma.ingles') }
 */
function opcionTraducible(id, grupoClave) {
  return {
    id,
    get texto() {
      return t(`${grupoClave}.${id}`);
    },
  };
}

/* Los nombres de los pueblos no se traducen */
export const PUEBLOS_MENORCA = [
  { id: 'mao', texto: 'Maó / Mahón' },
  { id: 'es-castell', texto: 'Es Castell' },
  { id: 'sant-lluis', texto: 'Sant Lluís' },
  { id: 'alaior', texto: 'Alaior' },
  { id: 'es-mercadal', texto: 'Es Mercadal' },
  { id: 'fornells', texto: 'Fornells' },
  { id: 'es-migjorn-gran', texto: 'Es Migjorn Gran' },
  { id: 'ferreries', texto: 'Ferreries' },
  { id: 'ciutadella', texto: 'Ciutadella' },
];

export const IDIOMAS = ['castellano', 'catalan', 'ingles', 'aleman', 'frances', 'italiano']
  .map((id) => opcionTraducible(id, 'opciones.idioma'));

export const OPCIONES_DISPONIBILIDAD = ['entre-semana', 'fines-semana', 'mananas', 'tardes', 'noches', 'urgencias', 'verano']
  .map((id) => opcionTraducible(id, 'opciones.disponibilidad'));

export const VEHICULOS = ['coche', 'moto']
  .map((id) => opcionTraducible(id, 'opciones.vehiculo'));

export const GENEROS = ['mujer', 'hombre', 'otro']
  .map((id) => opcionTraducible(id, 'opciones.genero'));

export const ORDENES_BUSQUEDA = ['recomendados', 'mejor-puntuados', 'mas-resenas', 'precio-bajo']
  .map((id) => opcionTraducible(id, 'opciones.orden'));

/** Motivos para denunciar a alguien */
export const MOTIVOS_DENUNCIA = ['seguridad-ninos', 'acoso', 'perfil-falso', 'comportamiento', 'spam', 'otro']
  .map((id) => opcionTraducible(id, 'opciones.motivoDenuncia'));

/** Devuelve el texto visible de un id. Ej: obtenerTexto(PUEBLOS_MENORCA, 'mao') → "Maó / Mahón" */
export function obtenerTexto(lista, id) {
  return lista.find((opcion) => opcion.id === id)?.texto ?? id;
}
