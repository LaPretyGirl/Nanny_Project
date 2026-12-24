/* =========================================================
   FICHA DE PERFIL
   Bloques para mostrar un perfil. Se usan tanto en "Mi perfil"
   como cuando una familia abre el perfil de una canguro.
   ========================================================= */

import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlEstrellas } from './estrellas.js';
import { crearHtmlEtiquetas } from './grupoChips.js';
import { crearHtmlInsigniaCertificado } from './insigniaCertificado.js';
import { formatearEdades } from '../utilidades/edadesNinos.js';
import { escaparHtml, formatearPrecio } from '../utilidades/texto.js';
import { calcularResumenPuntuacion } from '../datos/resenas.js';
import { t } from '../idiomas/idiomas.js';
import {
  ROLES, PUEBLOS_MENORCA, IDIOMAS, OPCIONES_DISPONIBILIDAD, VEHICULOS, GENEROS, obtenerTexto,
} from '../datos/constantes.js';

function traducirLista(ids = [], lista) {
  return ids.map((id) => obtenerTexto(lista, id));
}

/** Un bloque "TÍTULO + contenido" dentro de la ficha */
function crearHtmlDato(titulo, contenidoHtml) {
  return `
    <div class="ficha-dato">
      <h3 class="ficha-dato__titulo">${titulo}</h3>
      <div class="ficha-dato__contenido">${contenidoHtml}</div>
    </div>`;
}

/** Etiquetas de una lista, o "Sin indicar" si está vacía */
function crearHtmlEtiquetasOSinIndicar(textos, variante = '') {
  return textos.length ? crearHtmlEtiquetas(textos, variante) : `<span class="texto-suave">${t('ficha.sinIndicar')}</span>`;
}

/* ---------- Cabecera: foto, nombre, datos básicos ---------- */

export function crearHtmlCabeceraPerfil(usuario) {
  const esCanguro = usuario.rol === ROLES.CANGURO;
  const datosBasicos = [
    usuario.edad ? t('perfil.edadAnos', { edad: usuario.edad }) : null,
    usuario.genero ? obtenerTexto(GENEROS, usuario.genero) : null,
    usuario.pueblo ? `📍 ${obtenerTexto(PUEBLOS_MENORCA, usuario.pueblo)}` : null,
  ].filter(Boolean).join(' · ');

  const resumen = esCanguro ? calcularResumenPuntuacion(usuario.id) : null;

  return `
    <header class="cabecera-perfil">
      ${crearHtmlAvatar(usuario, 'grande')}
      <h1 class="cabecera-perfil__nombre">${escaparHtml(usuario.nombre || t('perfil.sinNombre'))}</h1>
      ${datosBasicos ? `<p class="cabecera-perfil__datos">${escaparHtml(datosBasicos)}</p>` : ''}
      <div class="cabecera-perfil__etiquetas">
        ${crearHtmlEtiquetas([t(esCanguro ? 'perfil.rolCanguro' : 'perfil.rolFamilia')], esCanguro ? 'melocoton' : 'lila')}
        ${esCanguro && usuario.experienciaAnos ? crearHtmlEtiquetas([t('perfil.experiencia', { anos: usuario.experienciaAnos })], 'cielo') : ''}
        ${esCanguro ? crearHtmlInsigniaCertificado(usuario, { sePuedeTocar: true }) : ''}
      </div>
      ${esCanguro ? `<button type="button" class="cabecera-perfil__puntuacion" data-ver-resenas>${crearHtmlEstrellas(resumen.media, resumen.total)}</button>` : ''}
      ${usuario.esEjemplo ? `<p class="aviso-ejemplo">${t('perfil.avisoEjemplo')}</p>` : ''}
    </header>`;
}

/* ---------- Ficha de canguro ---------- */

export function crearHtmlFichaCanguro(canguro) {
  const filasPrecios = (canguro.tarifas ?? []).map((tarifa) => `
      <div class="tabla-precios__fila">
        <span>${t('ficha.franjaEdad', { minima: escaparHtml(tarifa.edadMinima), maxima: escaparHtml(tarifa.edadMaxima) })}</span>
        <span>${t('ficha.precioHora', { precio: formatearPrecio(tarifa.precioHora) })}</span>
      </div>`).join('');

  const vehiculos = traducirLista(canguro.vehiculos, VEHICULOS);

  return `
    <section class="tarjeta seccion">
      ${canguro.descripcion ? crearHtmlDato(t('ficha.sobreMi'), `<p class="ficha-descripcion">${escaparHtml(canguro.descripcion)}</p>`) : ''}
      ${crearHtmlDato(t('ficha.precios'), `<div class="tabla-precios">${filasPrecios || `<span class="texto-suave">${t('ficha.precioConsultar')}</span>`}</div>`)}
      ${crearHtmlDato(t('ficha.zonas'), crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.zonas, PUEBLOS_MENORCA)))}
      ${crearHtmlDato(t('ficha.disponibilidad'), crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.disponibilidad, OPCIONES_DISPONIBILIDAD), 'lila'))}
      ${crearHtmlDato(t('ficha.idiomas'), crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.idiomas, IDIOMAS), 'cielo'))}
      ${crearHtmlDato(t('ficha.transporte'), vehiculos.length ? crearHtmlEtiquetas(vehiculos, 'melocoton') : `<span class="texto-suave">${t('ficha.sinVehiculo')}</span>`)}
    </section>`;
}

/* ---------- Ficha de familia / cliente ---------- */

export function crearHtmlFichaCliente(cliente) {
  const idiomas = traducirLista(cliente.idiomas, IDIOMAS);
  return `
    <section class="tarjeta seccion">
      ${crearHtmlDato(t('ficha.sobreNosotros'), cliente.descripcion
        ? `<p class="ficha-descripcion">${escaparHtml(cliente.descripcion)}</p>`
        : `<span class="texto-suave">${t('ficha.sinDescripcionFamilia')}</span>`)}
      ${cliente.edadesNinos ? crearHtmlDato(t('ficha.edadesNinos'), `<span>${escaparHtml(formatearEdades(cliente.edadesNinos))}</span>`) : ''}
      ${idiomas.length ? crearHtmlDato(t('ficha.idiomasCasa'), crearHtmlEtiquetas(idiomas, 'cielo')) : ''}
    </section>`;
}
