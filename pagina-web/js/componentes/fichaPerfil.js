/* =========================================================
   FICHA DE PERFIL
   Bloques para mostrar un perfil. Se usan tanto en "Mi perfil"
   como cuando una familia abre el perfil de una canguro.
   ========================================================= */

import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlEstrellas } from './estrellas.js';
import { crearHtmlEtiquetas } from './grupoChips.js';
import { escaparHtml, formatearPrecio } from '../utilidades/texto.js';
import { calcularResumenPuntuacion } from '../datos/resenas.js';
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
  return textos.length ? crearHtmlEtiquetas(textos, variante) : '<span class="texto-suave">Sin indicar</span>';
}

/* ---------- Cabecera: foto, nombre, datos básicos ---------- */

export function crearHtmlCabeceraPerfil(usuario) {
  const esCanguro = usuario.rol === ROLES.CANGURO;
  const datosBasicos = [
    usuario.edad ? `${usuario.edad} años` : null,
    usuario.genero ? obtenerTexto(GENEROS, usuario.genero) : null,
    usuario.pueblo ? `📍 ${obtenerTexto(PUEBLOS_MENORCA, usuario.pueblo)}` : null,
  ].filter(Boolean).join(' · ');

  const resumen = esCanguro ? calcularResumenPuntuacion(usuario.id) : null;

  return `
    <header class="cabecera-perfil">
      ${crearHtmlAvatar(usuario, 'grande')}
      <h1 class="cabecera-perfil__nombre">${escaparHtml(usuario.nombre || 'Sin nombre')}</h1>
      ${datosBasicos ? `<p class="cabecera-perfil__datos">${escaparHtml(datosBasicos)}</p>` : ''}
      <div class="cabecera-perfil__etiquetas">
        ${crearHtmlEtiquetas([esCanguro ? '🧸 Canguro' : '👨‍👩‍👧 Familia'], esCanguro ? 'melocoton' : 'lila')}
        ${esCanguro && usuario.experienciaAnos ? crearHtmlEtiquetas([`${usuario.experienciaAnos} años de experiencia`], 'cielo') : ''}
      </div>
      ${esCanguro ? crearHtmlEstrellas(resumen.media, resumen.total) : ''}
      ${usuario.esEjemplo ? '<p class="aviso-ejemplo">Perfil de ejemplo para probar la app</p>' : ''}
    </header>`;
}

/* ---------- Ficha de canguro ---------- */

export function crearHtmlFichaCanguro(canguro) {
  const filasPrecios = (canguro.tarifas ?? []).map((tarifa) => `
      <div class="tabla-precios__fila">
        <span>De ${escaparHtml(tarifa.edadMinima)} a ${escaparHtml(tarifa.edadMaxima)} años</span>
        <span>${formatearPrecio(tarifa.precioHora)}/hora</span>
      </div>`).join('');

  const vehiculos = traducirLista(canguro.vehiculos, VEHICULOS);

  return `
    <section class="tarjeta seccion">
      ${canguro.descripcion ? crearHtmlDato('Sobre mí', `<p class="ficha-descripcion">${escaparHtml(canguro.descripcion)}</p>`) : ''}
      ${crearHtmlDato('Precios', `<div class="tabla-precios">${filasPrecios || '<span class="texto-suave">Precio a consultar</span>'}</div>`)}
      ${crearHtmlDato('Zonas donde trabaja', crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.zonas, PUEBLOS_MENORCA)))}
      ${crearHtmlDato('Disponibilidad', crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.disponibilidad, OPCIONES_DISPONIBILIDAD), 'lila'))}
      ${crearHtmlDato('Idiomas', crearHtmlEtiquetasOSinIndicar(traducirLista(canguro.idiomas, IDIOMAS), 'cielo'))}
      ${crearHtmlDato('Transporte', vehiculos.length ? crearHtmlEtiquetas(vehiculos, 'melocoton') : '<span class="texto-suave">Sin vehículo propio</span>')}
    </section>`;
}

/* ---------- Ficha de familia / cliente ---------- */

export function crearHtmlFichaCliente(cliente) {
  const idiomas = traducirLista(cliente.idiomas, IDIOMAS);
  return `
    <section class="tarjeta seccion">
      ${crearHtmlDato('Sobre nosotros', cliente.descripcion
        ? `<p class="ficha-descripcion">${escaparHtml(cliente.descripcion)}</p>`
        : '<span class="texto-suave">Todavía no has escrito nada sobre tu familia.</span>')}
      ${cliente.edadesNinos ? crearHtmlDato('Edades de los niños', `<span>${escaparHtml(cliente.edadesNinos)}</span>`) : ''}
      ${idiomas.length ? crearHtmlDato('Idiomas en casa', crearHtmlEtiquetas(idiomas, 'cielo')) : ''}
    </section>`;
}
