/* =========================================================
   PANTALLA: BÚSQUEDA
   Tercera pestaña de la barra. Filtraje + lista de resultados.
   Los resultados se actualizan solos al cambiar cualquier filtro.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import {
  PUEBLOS_MENORCA, IDIOMAS, OPCIONES_DISPONIBILIDAD, GENEROS, ORDENES_BUSQUEDA, obtenerTexto,
} from '../datos/constantes.js';
import { buscarCanguros, contarFiltrosActivos, FILTROS_INICIALES } from '../logica/busquedaCanguros.js';
import { crearHtmlTarjetaCanguro } from '../componentes/tarjetaCanguro.js';
import { crearHtmlGrupoChips } from '../componentes/grupoChips.js';
import { ICONOS } from '../componentes/iconos.js';
import { pluralizar } from '../utilidades/texto.js';

/* Se guardan aquí para que, al volver de un perfil, sigan los mismos filtros */
let filtrosActuales = { ...FILTROS_INICIALES };
let panelFiltrajeAbierto = false;

const OPCIONES_VEHICULO_FILTRO = [
  { id: '', texto: 'Me da igual' },
  { id: 'cualquiera', texto: 'Con coche o moto' },
  { id: 'coche', texto: 'Con coche' },
  { id: 'moto', texto: 'Con moto' },
];

const GENEROS_FILTRO = [{ id: '', texto: 'Cualquiera' }, ...GENEROS.filter((genero) => genero.id !== 'otro')];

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
        <select id="filtrajeLocalizacion" name="pueblo" class="campo__entrada" aria-label="Pueblo">
          ${crearHtmlOpciones([{ id: '', texto: '📍 Toda Menorca' }, ...PUEBLOS_MENORCA], filtros.pueblo)}
        </select>
        <button type="button" id="botonFiltraje" class="boton boton--suave" aria-expanded="${panelFiltrajeAbierto}"
                aria-controls="panelFiltraje">
          ${ICONOS.filtros} Filtros
          <span id="contadorFiltrosActivos" class="insignia"></span>
        </button>
      </div>

      <label class="busqueda__orden">
        Ordenar por
        <select id="filtrajeOrden" name="orden" class="campo__entrada">
          ${crearHtmlOpciones(ORDENES_BUSQUEDA, filtros.orden)}
        </select>
      </label>

      <div id="panelFiltraje" class="panel-filtraje" ${panelFiltrajeAbierto ? '' : 'hidden'}>
        <div class="campo">
          <span class="campo__etiqueta">Disponibilidad</span>
          ${crearHtmlGrupoChips({ nombre: 'disponibilidad', lista: OPCIONES_DISPONIBILIDAD, seleccion: filtros.disponibilidad, idContenedor: 'filtrajeDisponibilidad' })}
        </div>

        <div class="formulario__fila">
          <label class="campo">
            <span class="campo__etiqueta">Edad de tu hijo/a</span>
            <input id="filtrajeEdadNino" name="edadNino" type="number" min="0" max="17" class="campo__entrada"
                   placeholder="Ej: 3" value="${filtros.edadNino}">
          </label>
          <label class="campo">
            <span class="campo__etiqueta">Precio máx. (€/h)</span>
            <input id="filtrajePrecioMaximo" name="precioMaximo" type="number" min="0" step="0.5" class="campo__entrada"
                   placeholder="Ej: 12" value="${filtros.precioMaximo}">
          </label>
        </div>

        <div class="campo">
          <span class="campo__etiqueta">Edad de la canguro</span>
          <div class="formulario__fila">
            <input id="filtrajeEdadCanguroMinima" name="edadCanguroMinima" type="number" min="16" max="99"
                   class="campo__entrada" placeholder="Desde" value="${filtros.edadCanguroMinima}" aria-label="Edad mínima de la canguro">
            <input id="filtrajeEdadCanguroMaxima" name="edadCanguroMaxima" type="number" min="16" max="99"
                   class="campo__entrada" placeholder="Hasta" value="${filtros.edadCanguroMaxima}" aria-label="Edad máxima de la canguro">
          </div>
        </div>

        <div class="campo">
          <span class="campo__etiqueta">Chico o chica</span>
          ${crearHtmlGrupoChips({ nombre: 'genero', lista: GENEROS_FILTRO, seleccion: filtros.genero, tipo: 'radio', idContenedor: 'filtrajeGenero' })}
        </div>

        <div class="campo">
          <span class="campo__etiqueta">Idiomas</span>
          ${crearHtmlGrupoChips({ nombre: 'idiomas', lista: IDIOMAS, seleccion: filtros.idiomas, idContenedor: 'filtrajeIdiomas' })}
        </div>

        <label class="campo">
          <span class="campo__etiqueta">Transporte</span>
          <select id="filtrajeVehiculo" name="vehiculo" class="campo__entrada">
            ${crearHtmlOpciones(OPCIONES_VEHICULO_FILTRO, filtros.vehiculo)}
          </select>
        </label>

        <button type="button" id="botonLimpiarFiltraje" class="boton boton--secundario boton--ancho">Quitar filtros</button>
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
  };
}

function pintarResultados(contenedor, usuarioActual) {
  const resultados = buscarCanguros(filtrosActuales, usuarioActual);
  const listaResultados = contenedor.querySelector('#listaResultados');
  const resumenResultados = contenedor.querySelector('#resumenResultados');
  const contadorFiltrosActivos = contenedor.querySelector('#contadorFiltrosActivos');

  const numeroFiltros = contarFiltrosActivos(filtrosActuales);
  contadorFiltrosActivos.textContent = numeroFiltros > 0 ? numeroFiltros : '';

  const lugar = filtrosActuales.pueblo ? `en ${obtenerTexto(PUEBLOS_MENORCA, filtrosActuales.pueblo)}` : 'en Menorca';
  resumenResultados.textContent = `${pluralizar(resultados.length, 'canguro', 'canguros')} ${lugar}`;

  if (resultados.length === 0) {
    listaResultados.innerHTML = `
      <div class="estado-vacio">
        <div class="estado-vacio__emoji">🔍</div>
        No hay canguros con estos filtros. Prueba a quitar alguno.
      </div>`;
    return;
  }

  // En "Recomendados" sin pueblo elegido: primero tu zona y luego el resto de la isla
  const separarPorZona = filtrosActuales.orden === 'recomendados' && !filtrosActuales.pueblo && usuarioActual.pueblo;
  let html = '';
  resultados.forEach((resultado, indice) => {
    const anterior = resultados[indice - 1];
    if (separarPorZona && indice === 0 && resultado.trabajaEnTuZona) {
      html += `<p class="separador-resultados">✨ Trabajan en ${obtenerTexto(PUEBLOS_MENORCA, usuarioActual.pueblo)}</p>`;
    }
    if (separarPorZona && !resultado.trabajaEnTuZona && (indice === 0 || anterior.trabajaEnTuZona)) {
      html += '<p class="separador-resultados">Resto de Menorca</p>';
    }
    html += crearHtmlTarjetaCanguro(resultado);
  });
  listaResultados.innerHTML = html;
}

export function pintarPantallaBusqueda(contenedor) {
  const usuarioActual = obtenerUsuarioActual();

  contenedor.innerHTML = `
    <section class="pantalla pantalla-busqueda">
      <header class="cabecera-pantalla"><h1>Buscar canguro</h1></header>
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

  pintarResultados(contenedor, usuarioActual);
}
