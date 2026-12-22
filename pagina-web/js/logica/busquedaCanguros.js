/* =========================================================
   BÚSQUEDA DE CANGUROS
   Aplica los filtros y ordena los resultados.
   No pinta nada: solo devuelve datos (la pantalla los pinta).
   ========================================================= */

import { obtenerCanguros } from '../datos/usuarios.js';
import { calcularResumenPuntuacion } from '../datos/resenas.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { tieneCertificadoVerificado } from '../componentes/insigniaCertificado.js';
import { esFavorita } from '../datos/favoritos.js';

export const FILTROS_INICIALES = {
  pueblo: '',
  orden: 'recomendados',
  disponibilidad: [],
  idiomas: [],
  genero: '',
  edadCanguroMinima: '',
  edadCanguroMaxima: '',
  edadNino: '',
  precioMaximo: '',
  vehiculo: '',
  soloVerificadas: false, // solo canguros con el certificado de delitos sexuales verificado
  soloFavoritas: false, // solo las guardadas con el corazón (no cuenta como filtro del panel)
};

/** Cuántos filtros del panel desplegable hay activos (para el numerito del botón) */
export function contarFiltrosActivos(filtros) {
  const camposDelPanel = [
    'disponibilidad', 'idiomas', 'genero', 'edadCanguroMinima',
    'edadCanguroMaxima', 'edadNino', 'precioMaximo', 'vehiculo', 'soloVerificadas',
  ];
  return camposDelPanel.filter((campo) => {
    const valor = filtros[campo];
    if (typeof valor === 'boolean') return valor;
    return Array.isArray(valor) ? valor.length > 0 : valor !== '';
  }).length;
}

/** Precio por hora que cobra para un niño de esa edad (o null si no cuida esa edad) */
export function obtenerPrecioParaEdad(canguro, edadNino) {
  const tarifa = canguro.tarifas?.find(
    (tarifa) => edadNino >= tarifa.edadMinima && edadNino <= tarifa.edadMaxima,
  );
  return tarifa ? tarifa.precioHora : null;
}

export function obtenerPrecioMinimo(canguro) {
  const precios = (canguro.tarifas ?? []).map((tarifa) => tarifa.precioHora);
  return precios.length ? Math.min(...precios) : null;
}

/**
 * Puntuación para "Recomendados": mezcla la media de estrellas con
 * el número de reseñas, para que 1 sola reseña de 5★ no gane a
 * 20 reseñas de 4,8★ (media bayesiana).
 */
function calcularPuntuacionRecomendacion(media, total) {
  const PUNTUACION_NEUTRA = 3.5;
  const PESO_NEUTRO = 3;
  return ((media ?? 0) * total + PUNTUACION_NEUTRA * PESO_NEUTRO) / (total + PESO_NEUTRO);
}

function cumpleFiltros(canguro, filtros, precioAplicable) {
  const contieneTodos = (listaCanguro = [], listaFiltro) =>
    listaFiltro.every((valor) => listaCanguro.includes(valor));

  if (filtros.pueblo && !canguro.zonas?.includes(filtros.pueblo)) return false;
  if (!contieneTodos(canguro.disponibilidad, filtros.disponibilidad)) return false;
  if (!contieneTodos(canguro.idiomas, filtros.idiomas)) return false;
  if (filtros.genero && canguro.genero !== filtros.genero) return false;
  if (filtros.edadCanguroMinima !== '' && canguro.edad < Number(filtros.edadCanguroMinima)) return false;
  if (filtros.edadCanguroMaxima !== '' && canguro.edad > Number(filtros.edadCanguroMaxima)) return false;
  if (filtros.edadNino !== '' && precioAplicable === null) return false;
  if (filtros.precioMaximo !== '' && (precioAplicable === null || precioAplicable > Number(filtros.precioMaximo))) return false;
  if (filtros.vehiculo === 'cualquiera' && !(canguro.vehiculos?.length > 0)) return false;
  if (['coche', 'moto'].includes(filtros.vehiculo) && !canguro.vehiculos?.includes(filtros.vehiculo)) return false;
  if (filtros.soloVerificadas && !tieneCertificadoVerificado(canguro)) return false;
  if (filtros.soloFavoritas && !esFavorita(canguro.id)) return false;
  return true;
}

/**
 * Devuelve la lista de resultados ya filtrada y ordenada.
 * Cada resultado: { canguro, media, total, precio, trabajaEnTuZona }
 */
export function buscarCanguros(filtros, usuarioActual) {
  const puebloDeReferencia = filtros.pueblo || usuarioActual?.pueblo || '';

  const resultados = obtenerCanguros()
    .filter((canguro) => canguro.id !== usuarioActual?.id)
    // Si hay un bloqueo entre las dos (en cualquier sentido), no se ven
    .filter((canguro) => !usuarioActual || !hayBloqueoEntre(usuarioActual.id, canguro.id))
    .map((canguro) => {
      const { media, total } = calcularResumenPuntuacion(canguro.id);
      const precio = filtros.edadNino !== ''
        ? obtenerPrecioParaEdad(canguro, Number(filtros.edadNino))
        : obtenerPrecioMinimo(canguro);
      return {
        canguro,
        media,
        total,
        precio,
        trabajaEnTuZona: Boolean(puebloDeReferencia) && canguro.zonas?.includes(puebloDeReferencia),
      };
    })
    .filter((resultado) => cumpleFiltros(resultado.canguro, filtros, resultado.precio));

  return ordenarResultados(resultados, filtros.orden);
}

function ordenarResultados(resultados, orden) {
  const copia = [...resultados];
  switch (orden) {
    case 'mejor-puntuados':
      return copia.sort((a, b) => (b.media ?? 0) - (a.media ?? 0) || b.total - a.total);
    case 'mas-resenas':
      return copia.sort((a, b) => b.total - a.total || (b.media ?? 0) - (a.media ?? 0));
    case 'precio-bajo':
      return copia.sort((a, b) => (a.precio ?? Infinity) - (b.precio ?? Infinity));
    case 'recomendados':
    default:
      // Primero las que trabajan en tu zona, después el resto; dentro de cada grupo,
      // primero las verificadas y después las mejor valoradas
      return copia.sort(
        (a, b) =>
          Number(b.trabajaEnTuZona) - Number(a.trabajaEnTuZona) ||
          Number(tieneCertificadoVerificado(b.canguro)) - Number(tieneCertificadoVerificado(a.canguro)) ||
          calcularPuntuacionRecomendacion(b.media, b.total) - calcularPuntuacionRecomendacion(a.media, a.total),
      );
  }
}
