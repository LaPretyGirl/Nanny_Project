/* =========================================================
   TARJETA "COMPLETA TU PERFIL"
   Sale en la pantalla de perfil mientras falten pasos:
     Paso 1: crear la cuenta (hecho al registrarse)
     Paso 2: tu información (foto, nombre, edad, pueblo…)
     Paso 3: más información (extras: precios, zonas…)

   Cada usuario guarda pasosPerfil: { informacion: bool, extra: bool }
   ========================================================= */

import { ROLES } from '../datos/constantes.js';
import { t } from '../idiomas/idiomas.js';

const TOTAL_PASOS = 3;

/** Cuentas antiguas y perfiles de ejemplo no tienen pasosPerfil: se dan por completos */
export function obtenerPasosPerfil(usuario) {
  return usuario.pasosPerfil ?? { informacion: true, extra: true };
}

/** 2, 3 o null si ya está todo */
export function obtenerSiguientePaso(usuario) {
  const pasos = obtenerPasosPerfil(usuario);
  if (!pasos.informacion) return 2;
  if (!pasos.extra) return 3;
  return null;
}

function crearListaPasos(usuario) {
  const pasos = obtenerPasosPerfil(usuario);
  const claveDetalleExtra = usuario.rol === ROLES.CANGURO ? 'pasos.extra.detalleCanguro' : 'pasos.extra.detalleCliente';
  return [
    { numero: 1, titulo: t('pasos.cuenta.titulo'), detalle: t('pasos.cuenta.detalle'), hecho: true },
    { numero: 2, titulo: t('pasos.informacion.titulo'), detalle: t('pasos.informacion.detalle'), hecho: pasos.informacion },
    { numero: 3, titulo: t('pasos.extra.titulo'), detalle: t(claveDetalleExtra), hecho: pasos.extra },
  ];
}

export function crearHtmlTarjetaCompletarPerfil(usuario) {
  const siguientePaso = obtenerSiguientePaso(usuario);
  if (!siguientePaso) {
    return '';
  }
  const listaPasos = crearListaPasos(usuario);
  const pasosHechos = listaPasos.filter((paso) => paso.hecho).length;
  const porcentaje = Math.round((pasosHechos / TOTAL_PASOS) * 100);

  const filasPasos = listaPasos.map((paso) => `
      <li class="lista-pasos__paso ${paso.hecho ? 'lista-pasos__paso--hecho' : ''} ${paso.numero === siguientePaso ? 'lista-pasos__paso--siguiente' : ''}">
        <span class="lista-pasos__numero" aria-hidden="true">${paso.hecho ? '✓' : paso.numero}</span>
        <span class="lista-pasos__texto">
          <strong>${paso.titulo}</strong>
          <small>${paso.detalle}</small>
        </span>
      </li>`).join('');

  return `
    <section class="tarjeta-completar-perfil" id="tarjetaCompletarPerfil">
      <div class="tarjeta-completar-perfil__cabecera">
        <h2 class="titulo-seccion">${t('pasos.titulo')}</h2>
        <span class="tarjeta-completar-perfil__contador">${t('pasos.contador', { hechos: pasosHechos, total: TOTAL_PASOS })}</span>
      </div>
      <div class="barra-progreso" role="progressbar" aria-valuenow="${porcentaje}" aria-valuemin="0" aria-valuemax="100">
        <div class="barra-progreso__relleno" style="width: ${porcentaje}%"></div>
      </div>
      <p class="texto-suave">${t('pasos.explicacion')}</p>
      <ol class="lista-pasos">${filasPasos}</ol>
      <a href="#/completar-perfil/${siguientePaso}" id="botonCompletarPerfil" class="boton boton--principal boton--ancho">
        ${t('pasos.irAlPaso', { numero: siguientePaso })}
      </a>
    </section>`;
}
