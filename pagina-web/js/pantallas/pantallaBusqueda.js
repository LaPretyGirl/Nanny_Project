/* =========================================================
   PANTALLA: BÚSQUEDA
   Tercera pestaña de la barra. Filtraje + lista de resultados.
   Los resultados se actualizan solos al cambiar cualquier filtro.
   ========================================================= */

import { crearHtmlOpcionesEdad } from '../componentes/selectorNinos.js';
import { activarBotonesFavorito } from '../componentes/botonFavorito.js';
import { contarFavoritas } from '../datos/favoritos.js';
import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  PUEBLOS_MENORCA, IDIOMAS, OPCIONES_DISPONIBILIDAD, GENEROS, ORDENES_BUSQUEDA, obtenerTexto,
} from '../datos/constantes.js';
import { buscarCanguros, contarFiltrosActivos, FILTROS_INICIALES } from '../logica/busquedaCanguros.js';
import { crearHtmlTarjetaCanguro } from '../componentes/tarjetaCanguro.js';
import { crearHtmlGrupoChips } from '../componentes/grupoChips.js';
import { ICONOS } from '../componentes/iconos.js';
import { t, contarConPlural } from '../idiomas/idiomas.js';

/* Se guardan aquí para que, al volver de un perfil, sigan los mismos filtros */
let filtrosActuales = { ...FILTROS_INICIALES };
let panelFiltrajeAbierto = false;

/* Funciones (y no listas fijas) para que el texto salga en el idioma elegido en cada momento */
function obtenerOpcionesVehiculoFiltro() {
  return [
    { id: '', texto: t('busqueda.vehiculo.igual') },
    { id: 'cualquiera', texto: t('busqueda.vehiculo.cualquiera') },
    { id: 'coche', texto: t('busqueda.vehiculo.coche') },
    { id: 'moto', texto: t('busqueda.vehiculo.moto') },
  ];
}

function obtenerGenerosFiltro() {
  return [{ id: '', texto: t('busqueda.cualquiera') }, ...GENEROS.filter((genero) => genero.id !== 'otro')];
}

/* ---------- HTML ---------- */

function crearHtmlOpciones(lista, valorSeleccionado) {
  return lista.map((opcion) =>
    `<option value="${opcion.id}" ${opcion.id === valorSeleccionado ? 'selected' : ''}>${opcion.texto}</option>`,
  ).join('');
}

function crearHtmlFormularioFiltraje(filtros) {
  return `
    <form id="formularioFiltraje" class="formulario-filtraje" novalidate>
      <div class="busqueda__barra-rapida">
        <select id="filtrajeLocalizacion" name="pueblo" class="campo__entrada" aria-label="${t('busqueda.pueblo')}">
          ${crearHtmlOpciones([{ id: '', texto: t('busqueda.todaMenorca') }, ...PUEBLOS_MENORCA], filtros.pueblo)}
        </select>
        <button type="button" id="botonFiltraje" class="boton boton--suave" aria-expanded="${panelFiltrajeAbierto}"
                aria-controls="panelFiltraje">
          ${ICONOS.filtros} ${t('busqueda.filtros')}
          <span id="contadorFiltrosActivos" class="insignia"></span>
        </button>
      </div>

      <div class="busqueda__fila-orden">
        <label class="busqueda__orden">
          <span aria-hidden="true">⇅</span>
          <select id="filtrajeOrden" name="orden" class="campo__entrada" aria-label="${t('busqueda.ordenarPor')}">
            ${crearHtmlOpciones(ORDENES_BUSQUEDA, filtros.orden)}
          </select>
        </label>
        <label class="chip chip--favoritas">
          <input type="checkbox" id="filtrajeSoloFavoritas" name="soloFavoritas" ${filtros.soloFavoritas ? 'checked' : ''}>
          <span>❤️ ${t('favoritos.filtro')}</span>
        </label>
      </div>

      <div id="panelFiltraje" class="panel-filtraje" ${panelFiltrajeAbierto ? '' : 'hidden'}>
        <div class="campo">
          <span class="campo__etiqueta">${t('busqueda.disponibilidad')}</span>
          ${crearHtmlGrupoChips({ nombre: 'disponibilidad', lista: OPCIONES_DISPONIBILIDAD, seleccion: filtros.disponibilidad, idContenedor: 'filtrajeDisponibilidad' })}
        </div>

        <div class="formulario__fila">
          <label class="campo">
            <span class="campo__etiqueta">${t('busqueda.edadNino')}</span>
            <select id="filtrajeEdadNino" name="edadNino" class="campo__entrada">
              ${crearHtmlOpcionesEdad(filtros.edadNino, t('busqueda.cualquiera'))}
            </select>
          </label>
          <label class="campo">
            <span class="campo__etiqueta">${t('busqueda.precioMaximo')}</span>
            <input id="filtrajePrecioMaximo" name="precioMaximo" type="number" min="0" step="0.5" class="campo__entrada"
                   placeholder="${t('busqueda.precioMaximoEjemplo')}" value="${filtros.precioMaximo}">
          </label>
        </div>

        <div class="campo">
          <span class="campo__etiqueta">${t('busqueda.edadCanguro')}</span>
          <div class="formulario__fila">
            <input id="filtrajeEdadCanguroMinima" name="edadCanguroMinima" type="number" min="18" max="99"
                   class="campo__entrada" placeholder="${t('busqueda.desde')}" value="${filtros.edadCanguroMinima}" aria-label="${t('busqueda.edadCanguroMinima')}">
            <input id="filtrajeEdadCanguroMaxima" name="edadCanguroMaxima" type="number" min="18" max="99"
                   class="campo__entrada" placeholder="${t('busqueda.hasta')}" value="${filtros.edadCanguroMaxima}" aria-label="${t('busqueda.edadCanguroMaxima')}">
          </div>
        </div>

        <div class="campo">
          <span class="campo__etiqueta">${t('busqueda.genero')}</span>
          ${crearHtmlGrupoChips({ nombre: 'genero', lista: obtenerGenerosFiltro(), seleccion: filtros.genero, tipo: 'radio', idContenedor: 'filtrajeGenero' })}
        </div>

        <div class="campo">
          <span class="campo__etiqueta">${t('busqueda.idiomas')}</span>
          ${crearHtmlGrupoChips({ nombre: 'idiomas', lista: IDIOMAS, seleccion: filtros.idiomas, idContenedor: 'filtrajeIdiomas' })}
        </div>

        <label class="campo">
          <span class="campo__etiqueta">${t('busqueda.transporte')}</span>
          <select id="filtrajeVehiculo" name="vehiculo" class="campo__entrada">
            ${crearHtmlOpciones(obtenerOpcionesVehiculoFiltro(), filtros.vehiculo)}
          </select>
        </label>

        <label class="casilla-condiciones__fila filtraje-verificadas">
          <input type="checkbox" id="filtrajeSoloVerificadas" name="soloVerificadas" ${filtros.soloVerificadas ? 'checked' : ''}>
          <span>✅ ${t('busqueda.soloVerificadas')}</span>
        </label>

        <button type="button" id="botonLimpiarFiltraje" class="boton boton--secundario boton--ancho">${t('busqueda.quitarFiltros')}</button>
      </div>
    </form>`;
}

/* ---------- Lógica de la pantalla ---------- */

function leerFiltros(formulario) {
  const datos = new FormData(formulario);
  return {
    pueblo: datos.get('pueblo') ?? '',
    orden: datos.get('orden') ?? 'recomendados',
    disponibilidad: datos.getAll('disponibilidad'),
    idiomas: datos.getAll('idiomas'),
    genero: datos.get('genero') ?? '',
    edadCanguroMinima: datos.get('edadCanguroMinima') ?? '',
    edadCanguroMaxima: datos.get('edadCanguroMaxima') ?? '',
    edadNino: datos.get('edadNino') ?? '',
    precioMaximo: datos.get('precioMaximo') ?? '',
    vehiculo: datos.get('vehiculo') ?? '',
    soloVerificadas: datos.get('soloVerificadas') === 'on',
    soloFavoritas: datos.get('soloFavoritas') === 'on',
  };
}

function pintarResultados(contenedor, usuarioActual) {
  const resultados = buscarCanguros(filtrosActuales, usuarioActual);
  const listaResultados = contenedor.querySelector('#listaResultados');
  const resumenResultados = contenedor.querySelector('#resumenResultados');
  const contadorFiltrosActivos = contenedor.querySelector('#contadorFiltrosActivos');

  const numeroFiltros = contarFiltrosActivos(filtrosActuales);
  contadorFiltrosActivos.textContent = numeroFiltros > 0 ? numeroFiltros : '';

  const cantidad = contarConPlural(resultados.length, 'plural.canguros');
  resumenResultados.textContent = filtrosActuales.pueblo
    ? t('busqueda.resumenPueblo', { cantidad, pueblo: obtenerTexto(PUEBLOS_MENORCA, filtrosActuales.pueblo) })
    : t('busqueda.resumenMenorca', { cantidad });

  if (resultados.length === 0) {
    const sinFavoritas = filtrosActuales.soloFavoritas && contarFavoritas() === 0;
    listaResultados.innerHTML = `
      <div class="estado-vacio">
        <div class="estado-vacio__emoji">${sinFavoritas ? '🤍' : '🔍'}</div>
        ${t(sinFavoritas ? 'favoritos.vacio' : 'busqueda.sinResultados')}
      </div>`;
    return;
  }

  // En "Recomendados" sin pueblo elegido: primero tu zona y luego el resto de la isla
  const separarPorZona = filtrosActuales.orden === 'recomendados' && !filtrosActuales.pueblo && usuarioActual.pueblo;
  let html = '';
  resultados.forEach((resultado, indice) => {
    const anterior = resultados[indice - 1];
    if (separarPorZona && indice === 0 && resultado.trabajaEnTuZona) {
      html += `<p class="separador-resultados">${t('busqueda.trabajanEn', { pueblo: obtenerTexto(PUEBLOS_MENORCA, usuarioActual.pueblo) })}</p>`;
    }
    if (separarPorZona && !resultado.trabajaEnTuZona && (indice === 0 || anterior.trabajaEnTuZona)) {
      html += `<p class="separador-resultados">${t('busqueda.restoMenorca')}</p>`;
    }
    html += crearHtmlTarjetaCanguro(resultado);
  });
  listaResultados.innerHTML = html;
}

export function pintarPantallaBusqueda(contenedor) {
  const usuarioActual = obtenerUsuarioActual();

  contenedor.innerHTML = `
    <section class="pantalla pantalla-busqueda">
      <header class="cabecera-pantalla"><h1>${t('busqueda.titulo')}</h1></header>
      ${crearHtmlFormularioFiltraje(filtrosActuales)}
      <p id="resumenResultados" class="busqueda__resumen"></p>
      <div id="listaResultados" class="lista-resultados"></div>
    </section>`;

  const formulario = contenedor.querySelector('#formularioFiltraje');
  const botonFiltraje = contenedor.querySelector('#botonFiltraje');
  const panelFiltraje = contenedor.querySelector('#panelFiltraje');

  // Abrir / cerrar el panel de filtros
  botonFiltraje.addEventListener('click', () => {
    panelFiltrajeAbierto = !panelFiltrajeAbierto;
    panelFiltraje.hidden = !panelFiltrajeAbierto;
    botonFiltraje.setAttribute('aria-expanded', String(panelFiltrajeAbierto));
  });

  // Cualquier cambio en un filtro → resultados nuevos
  formulario.addEventListener('input', () => {
    filtrosActuales = leerFiltros(formulario);
    pintarResultados(contenedor, usuarioActual);
  });

  // Quitar todos los filtros (se mantiene el pueblo y el orden)
  contenedor.querySelector('#botonLimpiarFiltraje').addEventListener('click', () => {
    filtrosActuales = { ...FILTROS_INICIALES, pueblo: filtrosActuales.pueblo, orden: filtrosActuales.orden };
    pintarPantallaBusqueda(contenedor);
  });

  // Corazones: al quitar una favorita con el filtro "Favoritas" puesto, desaparece de la lista
  activarBotonesFavorito(contenedor.querySelector('#listaResultados'), () => {
    if (filtrosActuales.soloFavoritas) pintarResultados(contenedor, usuarioActual);
  });

  pintarResultados(contenedor, usuarioActual);
}
