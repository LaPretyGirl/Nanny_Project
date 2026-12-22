/* =========================================================
   CONTRATACIONES (tabla "contrataciones" de Supabase)
   Una familia pide a una canguro un día y unas horas;
   la canguro acepta o rechaza. Sin pagos: el dinero se
   acuerda fuera de la app.

   Estados: pendiente → aceptada | rechazada | cancelada
            aceptada  → cancelada (antes de que termine, y explicando el motivo)

   Forma en la web:
   { id, familiaId, canguroId, fecha ('2026-12-24'), horaInicio ('20:00'), horaFin ('23:30'),
     numeroNinos, edadesNinos ('1, 10'), notas, estado, fechaCreacion, fechaRespuesta,
     precioEstimado (lo calcula Supabase; null si falta alguna tarifa), motivoCancelacion, canceladaPor,
     terminaEn ('2026-12-24T23:30:00', hora de Menorca) }

   Reseñas: una por cada contratación ACEPTADA que ya ha
   TERMINADO (lo comprueba también Supabase).

   Horarios: una canguro no puede tener dos reservas a la vez
   (lo comprueba Supabase: función comprobar_hueco_de_canguro).
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { leerDato, guardarDato } from './almacenamiento.js';

export const ESTADOS_CONTRATACION = {
  PENDIENTE: 'pendiente',
  ACEPTADA: 'aceptada',
  RECHAZADA: 'rechazada',
  CANCELADA: 'cancelada',
};

/** Códigos de error que devuelve Supabase cuando el horario choca */
export const ERRORES_DE_HORARIO = {
  YA_PEDIDA: 'CG001', // esta familia ya ha pedido a esta canguro a esa hora
  CANGURO_OCUPADA: 'CG002', // la canguro ya ha aceptado otra reserva a esa hora
};

/** "20:00:00" → "20:00" */
function quitarSegundos(hora) {
  return hora?.slice(0, 5) ?? '';
}

function convertirFilaEnContratacion(fila) {
  return {
    id: fila.id,
    familiaId: fila.familia_id,
    canguroId: fila.canguro_id,
    fecha: fila.fecha,
    horaInicio: quitarSegundos(fila.hora_inicio),
    horaFin: quitarSegundos(fila.hora_fin),
    numeroNinos: fila.numero_ninos,
    edadesNinos: fila.edades_ninos,
    notas: fila.notas,
    estado: fila.estado,
    fechaCreacion: fila.fecha_creacion,
    fechaRespuesta: fila.fecha_respuesta,
    terminaEn: fila.termina_en,
    precioEstimado: fila.precio_estimado === null || fila.precio_estimado === undefined ? null : Number(fila.precio_estimado),
    motivoCancelacion: fila.motivo_cancelacion ?? '',
    canceladaPor: fila.cancelada_por ?? null,
  };
}

/* ---------- Copia en memoria de mis contrataciones ---------- */

let contratacionesCargadas = [];

export async function cargarContrataciones() {
  const filas = comprobarRespuesta(await supabase.from('contrataciones').select('*'));
  contratacionesCargadas = filas.map(convertirFilaEnContratacion);
}

/** ¿Ya ha pasado la hora de fin? (la hora es la de Menorca, igual que la del móvil allí) */
export function haTerminado(contratacion) {
  return new Date(contratacion.terminaEn) <= new Date();
}

/** Mis contrataciones (como familia o como canguro), las más próximas primero */
export function obtenerContratacionesDeUsuario(usuarioId) {
  return contratacionesCargadas
    .filter((contratacion) => [contratacion.familiaId, contratacion.canguroId].includes(usuarioId))
    .sort((a, b) => `${a.fecha}${a.horaInicio}`.localeCompare(`${b.fecha}${b.horaInicio}`));
}

/**
 * Junta lo que se pidió de una vez (varios días seguidos comparten la misma fecha_creacion).
 * Devuelve una lista de grupos; un solo día es un grupo de uno.
 */
export function agruparPorPeticion(contrataciones) {
  const grupos = new Map();
  contrataciones.forEach((una) => {
    const clave = `${una.familiaId}|${una.canguroId}|${una.fechaCreacion}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), una]);
  });
  return [...grupos.values()];
}

/** Peticiones que una canguro todavía tiene que contestar (varios días a la vez cuentan como una) */
export function contarSolicitudesPendientes(canguroId) {
  return agruparPorPeticion(contratacionesCargadas.filter(
    (contratacion) => contratacion.canguroId === canguroId
      && contratacion.estado === ESTADOS_CONTRATACION.PENDIENTE
      && !haTerminado(contratacion),
  )).length;
}

export function obtenerContratacionPorId(contratacionId) {
  return contratacionesCargadas.find((contratacion) => contratacion.id === contratacionId) ?? null;
}

/** ¿Es un servicio terminado de esta familia? (una reseña por servicio) */
export function sePuedeResenar(contratacion, familiaId) {
  return contratacion.familiaId === familiaId
    && contratacion.estado === ESTADOS_CONTRATACION.ACEPTADA
    && haTerminado(contratacion);
}

/** ¿Ya he pedido (o tengo) a esta canguro en ese rato? Pedir a otra canguro a la misma hora sí se puede */
export function yaLaHePedidoAEsaHora({ familiaId, canguroId, fecha, horaInicio, horaFin }) {
  const empieza = new Date(`${fecha}T${horaInicio}`);
  const termina = new Date(`${fecha}T${horaFin}`);
  if (termina <= empieza) termina.setDate(termina.getDate() + 1);
  return contratacionesCargadas.some(
    (una) => una.familiaId === familiaId
      && una.canguroId === canguroId
      && [ESTADOS_CONTRATACION.PENDIENTE, ESTADOS_CONTRATACION.ACEPTADA].includes(una.estado)
      && new Date(`${una.fecha}T${una.horaInicio}`) < termina
      && new Date(una.terminaEn) > empieza,
  );
}

/* ---------- Novedades (para los avisos) ---------- */

/** Cada persona, en este navegador: hasta cuándo ha visto "Mis reservas" */
const claveReservasVistas = (usuarioId) => `reservasVistasHasta.${usuarioId}`;

export function obtenerReservasVistasHasta(usuarioId) {
  return new Date(leerDato(claveReservasVistas(usuarioId), 0));
}

/** Respuestas de canguros (aceptada / rechazada) que la familia aún no ha visto */
export function contarRespuestasNuevas(familiaId) {
  const vistoHasta = obtenerReservasVistasHasta(familiaId);
  return contratacionesCargadas.filter(
    (contratacion) => contratacion.familiaId === familiaId
      && [ESTADOS_CONTRATACION.ACEPTADA, ESTADOS_CONTRATACION.RECHAZADA].includes(contratacion.estado)
      && contratacion.fechaRespuesta
      && new Date(contratacion.fechaRespuesta) > vistoHasta,
  ).length;
}

export function marcarReservasComoVistas(usuarioId) {
  guardarDato(claveReservasVistas(usuarioId), new Date().toISOString());
}

/** Guarda en memoria una contratación que acaba de llegar o cambiar (en directo) */
export function aplicarContratacionRecibida(fila) {
  const contratacion = convertirFilaEnContratacion(fila);
  const yaEstaba = contratacionesCargadas.some((una) => una.id === contratacion.id);
  contratacionesCargadas = yaEstaba
    ? contratacionesCargadas.map((una) => (una.id === contratacion.id ? contratacion : una))
    : [...contratacionesCargadas, contratacion];
}

/* ---------- Guardar ---------- */

export async function pedirContratacion({ familiaId, canguroId, fecha, horaInicio, horaFin, numeroNinos, edadesNinos, notas, fechaCreacion }) {
  const fila = comprobarRespuesta(await supabase
    .from('contrataciones')
    .insert({
      familia_id: familiaId,
      canguro_id: canguroId,
      fecha,
      hora_inicio: horaInicio,
      hora_fin: horaFin,
      numero_ninos: numeroNinos,
      edades_ninos: edadesNinos.trim(),
      notas: notas.trim(),
      ...(fechaCreacion ? { fecha_creacion: fechaCreacion } : {}),
    })
    .select()
    .single());
  const contratacion = convertirFilaEnContratacion(fila);
  contratacionesCargadas = [...contratacionesCargadas, contratacion];
  return contratacion;
}

/**
 * Pide uno o varios días. horario: [{ fecha, horaInicio, horaFin }] (cada día puede tener sus horas).
 * Va día a día: si uno no puede ser, los demás sí se piden.
 * Devuelve los días en cada caso: { pedidos, ocupados, repetidos, fallidos }
 */
export async function pedirVariosDias(peticion, horario) {
  const fechaCreacion = new Date().toISOString(); // la misma en todos: así salen juntos
  const resultado = { pedidos: [], ocupados: [], repetidos: [], fallidos: [] };
  for (const { fecha, horaInicio, horaFin } of horario) {
    try {
      await pedirContratacion({ ...peticion, fecha, horaInicio, horaFin, fechaCreacion });
      resultado.pedidos.push(fecha);
    } catch (error) {
      if (error.code === ERRORES_DE_HORARIO.CANGURO_OCUPADA) resultado.ocupados.push(fecha);
      else if (error.code === ERRORES_DE_HORARIO.YA_PEDIDA) resultado.repetidos.push(fecha);
      else resultado.fallidos.push(fecha);
    }
  }
  return resultado;
}

/**
 * Cancela una reserva ACEPTADA y manda el motivo por el chat, todo a la vez.
 * Devuelve el id del chat (null si hay un bloqueo: se cancela sin mensaje).
 */
export async function cancelarReserva(contratacionId, motivo, mensaje) {
  return comprobarRespuesta(await supabase.rpc('cancelar_contratacion', {
    contratacion_id: contratacionId, motivo, mensaje,
  }));
}

/** Aceptar, rechazar o retirar una petición (Supabase comprueba quién puede hacer cada cosa) */
export async function cambiarEstadoContratacion(contratacionId, estadoNuevo) {
  const fila = comprobarRespuesta(await supabase
    .from('contrataciones')
    .update({ estado: estadoNuevo })
    .eq('id', contratacionId)
    .select()
    .single());
  const contratacion = convertirFilaEnContratacion(fila);
  contratacionesCargadas = contratacionesCargadas.map((otra) => (otra.id === contratacionId ? contratacion : otra));
  return contratacion;
}
