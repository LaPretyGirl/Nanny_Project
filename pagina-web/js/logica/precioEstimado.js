/* =========================================================
   PRECIO ESTIMADO
   Suma el precio por hora de cada niño (según su edad y las
   tarifas de la canguro) y lo multiplica por las horas.
   Es orientativo: Cangur no gestiona pagos.

   Al pedir, Supabase hace esta misma cuenta y la guarda en
   precio_estimado (función preparar_contratacion_nueva): si
   cambias una, cambia la otra.
   ========================================================= */

import { obtenerPrecioParaEdad } from './busquedaCanguros.js';

/** '20:00', '23:30' → 3.5. Si la hora de fin es menor, termina al día siguiente */
export function calcularHoras(horaInicio, horaFin) {
  const enMinutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
  const minutos = enMinutos(horaFin) - enMinutos(horaInicio);
  return (minutos <= 0 ? minutos + 24 * 60 : minutos) / 60;
}

/** Devuelve { horas, precioPorHora, porEdad: [{ edad, precio }], total, edadesSinPrecio } o null si faltan datos */
export function calcularPrecioEstimado(canguro, { edades, horaInicio, horaFin }) {
  if (!edades.length || !horaInicio || !horaFin || horaInicio === horaFin) return null;
  const precios = edades.map((edad) => obtenerPrecioParaEdad(canguro, edad));
  const edadesSinPrecio = [...new Set(edades.filter((_, indice) => precios[indice] === null))];
  const horas = calcularHoras(horaInicio, horaFin);
  const precioPorHora = precios.reduce((suma, precio) => suma + (precio ?? 0), 0);
  const porEdad = edades.map((edad, indice) => ({ edad, precio: precios[indice] }));
  return { horas, precioPorHora, porEdad, total: Math.round(precioPorHora * horas * 100) / 100, edadesSinPrecio };
}
