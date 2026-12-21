/* =========================================================
   CONSTANTES
   Listas fijas de la app: pueblos, idiomas, disponibilidad...
   Para añadir una opción nueva, basta con añadirla aquí.
   El "id" se guarda en los datos; el "texto" es lo que se ve.
   ========================================================= */

export const NOMBRE_APP = 'Cangur';
export const LEMA_APP = 'Canguros de confianza en Menorca';
export const VERSION_APP = '0.1.0 (prototipo)';

export const ROLES = {
  CANGURO: 'canguro',
  CLIENTE: 'cliente',
};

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

export const IDIOMAS = [
  { id: 'castellano', texto: 'Castellano' },
  { id: 'catalan', texto: 'Català / Menorquí' },
  { id: 'ingles', texto: 'Inglés' },
  { id: 'aleman', texto: 'Alemán' },
  { id: 'frances', texto: 'Francés' },
  { id: 'italiano', texto: 'Italiano' },
];

export const OPCIONES_DISPONIBILIDAD = [
  { id: 'entre-semana', texto: 'Entre semana' },
  { id: 'fines-semana', texto: 'Fines de semana' },
  { id: 'mananas', texto: 'Mañanas' },
  { id: 'tardes', texto: 'Tardes' },
  { id: 'noches', texto: 'Noches' },
  { id: 'urgencias', texto: 'Urgencias / último momento' },
  { id: 'verano', texto: 'Temporada de verano' },
];

export const VEHICULOS = [
  { id: 'coche', texto: '🚗 Coche' },
  { id: 'moto', texto: '🛵 Moto' },
];

export const GENEROS = [
  { id: 'mujer', texto: 'Mujer' },
  { id: 'hombre', texto: 'Hombre' },
  { id: 'otro', texto: 'Otro / prefiero no decirlo' },
];

export const ORDENES_BUSQUEDA = [
  { id: 'recomendados', texto: 'Recomendados' },
  { id: 'mejor-puntuados', texto: 'Mejor puntuados' },
  { id: 'mas-resenas', texto: 'Con más reseñas' },
  { id: 'precio-bajo', texto: 'Precio más bajo' },
];

/** Devuelve el texto visible de un id. Ej: obtenerTexto(PUEBLOS_MENORCA, 'mao') → "Maó / Mahón" */
export function obtenerTexto(lista, id) {
  return lista.find((opcion) => opcion.id === id)?.texto ?? id;
}
