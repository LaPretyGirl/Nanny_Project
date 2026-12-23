/* =========================================================
   FORMULARIO DE PERFIL
   Dividido en dos bloques (secciones) que se pueden mostrar
   juntos o por separado:

   - 'informacion' (paso 2): foto, nombre, edad, género, pueblo,
                             presentación e idiomas
   - 'extra'       (paso 3): canguro → precios, zonas, disponibilidad,
                             transporte y experiencia
                             familia → edades de los niños

   Lo único obligatorio es el nombre. Lo demás es opcional.

   Funciones:
   - crearHtmlFormularioPerfil(): devuelve el HTML
   - activarFormularioPerfil():   foto, tarifas y quitar el rojo al corregir
   - leerDatosFormularioPerfil(): convierte el formulario en objeto
   - validarPerfil():             devuelve el primer error o null
   - mostrarErrorFormulario():    marca en rojo lo que está mal
   ========================================================= */

import {
  crearHtmlSelectorNinos, activarSelectorNinos, obtenerEdadesElegidas, MAXIMO_NINOS,
} from './selectorNinos.js';
import { EDAD_MAXIMA, escribirEdades, leerEdades } from '../utilidades/edadesNinos.js';
import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlGrupoChips } from './grupoChips.js';
import { mostrarAviso } from './aviso.js';
import {
  marcarCampoConError, limpiarErrorCampo, limpiarErroresFormulario, enfocarPrimerError,
} from './validacionCampos.js';
import { escaparHtml } from '../utilidades/texto.js';
import { t } from '../idiomas/idiomas.js';
import { redimensionarFoto } from '../utilidades/imagen.js';
import {
  ROLES, EDAD_MINIMA, PUEBLOS_MENORCA, IDIOMAS, OPCIONES_DISPONIBILIDAD, VEHICULOS, GENEROS,
} from '../datos/constantes.js';

export const SECCIONES_PERFIL = {
  INFORMACION: 'informacion',
  EXTRA: 'extra',
};

const EDAD_MINIMA_CANGURO = EDAD_MINIMA;
const EDAD_MINIMA_FAMILIA = EDAD_MINIMA;
const TARIFA_VACIA = { edadMinima: '', edadMaxima: '', precioHora: '' };

/* =========================================================
   HTML
   ========================================================= */

function crearHtmlOpcionesSelect(lista, valorSeleccionado, textoVacio) {
  const vacia = `<option value="">${textoVacio}</option>`;
  const opciones = lista.map((opcion) =>
    `<option value="${opcion.id}" ${opcion.id === valorSeleccionado ? 'selected' : ''}>${escaparHtml(opcion.texto)}</option>`,
  );
  return vacia + opciones.join('');
}

export function crearHtmlFilaTarifa(tarifa = TARIFA_VACIA) {
  return `
    <div class="fila-tarifa">
      <label>${t('formulario.precios.de')} <input type="number" name="tarifaEdadMinima" min="0" max="${EDAD_MAXIMA}" value="${escaparHtml(tarifa.edadMinima)}" aria-label="${t('formulario.precios.edadMinima')}"></label>
      <label>${t('formulario.precios.a')} <input type="number" name="tarifaEdadMaxima" min="0" max="${EDAD_MAXIMA}" value="${escaparHtml(tarifa.edadMaxima)}" aria-label="${t('formulario.precios.edadMaxima')}"> ${t('formulario.precios.anos')}</label>
      <label><input type="number" name="tarifaPrecioHora" min="0" step="0.5" value="${escaparHtml(tarifa.precioHora)}" aria-label="${t('formulario.precios.precioHora')}"> €/h</label>
      <button type="button" class="boton-icono" data-accion="quitarTarifa" aria-label="${t('formulario.precios.quitar')}">✕</button>
    </div>`;
}

/* ---------- Bloque "informacion" (paso 2) ---------- */

function crearHtmlSeccionInformacion(usuario, esCanguro) {
  return `
    <div class="campo-foto">
      <div id="vistaPreviaFoto">${crearHtmlAvatar(usuario, 'grande')}</div>
      <label class="boton boton--secundario boton--pequeno">
        ${t(usuario.foto ? 'formulario.cambiarFoto' : 'formulario.subirFoto')}
        <input type="file" id="campoFoto" accept="image/*" hidden>
      </label>
      <input type="hidden" name="foto" id="campoFotoDatos" value="${escaparHtml(usuario.foto ?? '')}">
    </div>

    <fieldset class="formulario__grupo">
      <legend>${t('formulario.sobreTi')}</legend>
      <label class="campo">
        <span class="campo__etiqueta">${t('formulario.nombre')}</span>
        <input class="campo__entrada" type="text" name="nombre" id="campoNombre" autocomplete="given-name"
               value="${escaparHtml(usuario.nombre ?? '')}">
      </label>
      <div class="formulario__fila">
        <label class="campo">
          <span class="campo__etiqueta">${t('formulario.edad')}</span>
          <input class="campo__entrada" type="number" name="edad" id="campoEdad" min="${esCanguro ? EDAD_MINIMA_CANGURO : EDAD_MINIMA_FAMILIA}" max="99"
                 value="${escaparHtml(usuario.edad ?? '')}">
        </label>
        <label class="campo">
          <span class="campo__etiqueta">${t('formulario.genero')}</span>
          <select class="campo__entrada" name="genero" id="campoGenero">
            ${crearHtmlOpcionesSelect(GENEROS, usuario.genero, t('formulario.elegir'))}
          </select>
        </label>
      </div>
      <label class="campo">
        <span class="campo__etiqueta">${t('formulario.dondeVives')}</span>
        <select class="campo__entrada" name="pueblo" id="campoPueblo">
          ${crearHtmlOpcionesSelect(PUEBLOS_MENORCA, usuario.pueblo, t('formulario.elegirPueblo'))}
        </select>
      </label>
      <label class="campo">
        <span class="campo__etiqueta">${t(esCanguro ? 'formulario.presentate' : 'formulario.sobreFamilia')}</span>
        <textarea class="campo__entrada" name="descripcion" id="campoDescripcion" maxlength="600"
          placeholder="${t(esCanguro ? 'formulario.presentateEjemplo' : 'formulario.sobreFamiliaEjemplo')}">${escaparHtml(usuario.descripcion ?? '')}</textarea>
      </label>
      <div class="campo">
        <span class="campo__etiqueta">${t('formulario.idiomas')}</span>
        ${crearHtmlGrupoChips({ nombre: 'idiomas', lista: IDIOMAS, seleccion: usuario.idiomas ?? [], idContenedor: 'campoIdiomas' })}
      </div>
    </fieldset>`;
}

/* ---------- Bloque "extra" (paso 3) ---------- */

function crearHtmlSeccionExtraCanguro(usuario) {
  const tarifas = usuario.tarifas?.length ? usuario.tarifas : [TARIFA_VACIA];
  return `
    <fieldset class="formulario__grupo">
      <legend>${t('formulario.precios.titulo')}</legend>
      <p class="campo__ayuda">${t('formulario.precios.ayuda')}</p>
      <div id="listaTarifas" class="lista-tarifas">
        ${tarifas.map(crearHtmlFilaTarifa).join('')}
      </div>
      <button type="button" id="botonAnadirTarifa" class="boton boton--suave boton--pequeno">${t('formulario.precios.anadir')}</button>
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>${t('formulario.zonas.titulo')}</legend>
      <p class="campo__ayuda">${t('formulario.zonas.ayuda')}</p>
      ${crearHtmlGrupoChips({ nombre: 'zonas', lista: PUEBLOS_MENORCA, seleccion: usuario.zonas ?? [], idContenedor: 'campoZonas' })}
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>${t('formulario.disponibilidad.titulo')}</legend>
      ${crearHtmlGrupoChips({ nombre: 'disponibilidad', lista: OPCIONES_DISPONIBILIDAD, seleccion: usuario.disponibilidad ?? [], idContenedor: 'campoDisponibilidad' })}
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>${t('formulario.transporte.titulo')}</legend>
      ${crearHtmlGrupoChips({ nombre: 'vehiculos', lista: VEHICULOS, seleccion: usuario.vehiculos ?? [], idContenedor: 'campoVehiculos' })}
      <label class="campo">
        <span class="campo__etiqueta">${t('formulario.experiencia')}</span>
        <input class="campo__entrada" type="number" name="experienciaAnos" id="campoExperiencia" min="0" max="60"
               value="${escaparHtml(usuario.experienciaAnos ?? '')}">
      </label>
    </fieldset>`;
}

function crearHtmlSeccionExtraCliente(usuario) {
  return `
    <fieldset class="formulario__grupo">
      <legend>${t('formulario.familia.titulo')}</legend>
      <span class="campo__etiqueta">${t('formulario.edadesNinos')}</span>
      ${crearHtmlSelectorNinos(leerEdades(usuario.edadesNinos).slice(0, MAXIMO_NINOS))}
    </fieldset>`;
}

/**
 * @param {object}   opciones
 * @param {object}   opciones.usuario    datos actuales
 * @param {string}   opciones.rol        ROLES.CANGURO o ROLES.CLIENTE
 * @param {string[]} opciones.secciones  qué bloques mostrar (por defecto, los dos)
 * @param {string}   opciones.textoBoton texto del botón de guardar
 */
export function crearHtmlFormularioPerfil({
  usuario = {},
  rol,
  secciones = [SECCIONES_PERFIL.INFORMACION, SECCIONES_PERFIL.EXTRA],
  textoBoton = t('formulario.guardarCambios'),
}) {
  const esCanguro = rol === ROLES.CANGURO;
  const mostrarInformacion = secciones.includes(SECCIONES_PERFIL.INFORMACION);
  const mostrarExtra = secciones.includes(SECCIONES_PERFIL.EXTRA);

  return `
    <form id="formularioPerfil" class="formulario" novalidate>
      ${mostrarInformacion ? crearHtmlSeccionInformacion(usuario, esCanguro) : ''}
      ${mostrarExtra && esCanguro ? crearHtmlSeccionExtraCanguro(usuario) : ''}
      ${mostrarExtra && !esCanguro ? crearHtmlSeccionExtraCliente(usuario) : ''}

      <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
      <button type="submit" id="botonGuardarPerfil" class="boton boton--principal boton--ancho">${textoBoton}</button>
    </form>`;
}

/* =========================================================
   COMPORTAMIENTO
   ========================================================= */

export function activarFormularioPerfil(formulario) {
  // --- Al corregir un campo en rojo, el rojo desaparece ---
  formulario.addEventListener('input', (evento) => {
    if (evento.target.getAttribute('aria-invalid') === 'true') {
      limpiarErrorCampo(evento.target);
    }
    evento.target.closest('.fila-tarifa')?.classList.remove('fila-tarifa--error');
  });

  activarSelectorNinos(formulario); // solo en el bloque "extra" de familias

  // --- Foto: al elegirla, se reduce y se enseña (solo en el bloque "informacion") ---
  const campoFoto = formulario.querySelector('#campoFoto');
  campoFoto?.addEventListener('change', async () => {
    try {
      const fotoDatos = await redimensionarFoto(campoFoto.files[0]);
      formulario.querySelector('#campoFotoDatos').value = fotoDatos;
      const nombre = formulario.querySelector('#campoNombre').value;
      formulario.querySelector('#vistaPreviaFoto').innerHTML = crearHtmlAvatar({ foto: fotoDatos, nombre }, 'grande');
    } catch (error) {
      mostrarAviso(error.message, 'error');
    }
  });

  // --- Tarifas (solo en el bloque "extra" de canguros) ---
  const listaTarifas = formulario.querySelector('#listaTarifas');
  if (!listaTarifas) {
    return;
  }
  formulario.querySelector('#botonAnadirTarifa').addEventListener('click', () => {
    listaTarifas.insertAdjacentHTML('beforeend', crearHtmlFilaTarifa());
  });
  listaTarifas.addEventListener('click', (evento) => {
    const botonQuitar = evento.target.closest('[data-accion="quitarTarifa"]');
    if (botonQuitar) {
      botonQuitar.closest('.fila-tarifa').remove();
    }
  });
}

/**
 * Lee los campos que haya en el formulario y devuelve un objeto
 * SOLO con esos datos (así, guardar el paso 2 no borra lo del paso 3).
 */
export function leerDatosFormularioPerfil(formulario, rol) {
  const datos = new FormData(formulario);
  const numeroONull = (valor) => (valor === '' || valor === null ? null : Number(valor));
  const tieneCampo = (nombre) => Boolean(formulario.querySelector(`[name="${nombre}"]`));
  const perfil = {};

  if (tieneCampo('nombre')) {
    perfil.nombre = (datos.get('nombre') ?? '').trim();
    perfil.edad = numeroONull(datos.get('edad'));
    perfil.genero = datos.get('genero') || null;
    perfil.pueblo = datos.get('pueblo') || null;
    perfil.descripcion = (datos.get('descripcion') ?? '').trim();
    perfil.idiomas = datos.getAll('idiomas');
    perfil.foto = datos.get('foto') || null;
  }

  if (rol === ROLES.CANGURO && tieneCampo('zonas')) {
    const edadesMinimas = datos.getAll('tarifaEdadMinima');
    const edadesMaximas = datos.getAll('tarifaEdadMaxima');
    const precios = datos.getAll('tarifaPrecioHora');

    perfil.experienciaAnos = numeroONull(datos.get('experienciaAnos'));
    perfil.vehiculos = datos.getAll('vehiculos');
    perfil.zonas = datos.getAll('zonas');
    perfil.disponibilidad = datos.getAll('disponibilidad');
    perfil.tarifas = edadesMinimas
      .map((edadMinima, indice) => ({
        edadMinima: numeroONull(edadMinima),
        edadMaxima: numeroONull(edadesMaximas[indice]),
        precioHora: numeroONull(precios[indice]),
      }))
      .filter((tarifa) => tarifa.edadMinima !== null || tarifa.edadMaxima !== null || tarifa.precioHora !== null)
      .sort((a, b) => (a.edadMinima ?? 0) - (b.edadMinima ?? 0));
  }

  if (rol === ROLES.CLIENTE && tieneCampo('edadNino')) {
    perfil.edadesNinos = escribirEdades(obtenerEdadesElegidas(formulario));
  }

  return perfil;
}

function tarifaEstaIncompleta(tarifa) {
  return tarifa.edadMinima === null || tarifa.edadMaxima === null || tarifa.precioHora === null;
}

function tarifaFueraDeRango({ edadMinima, edadMaxima, precioHora }) {
  return [edadMinima, edadMaxima].some((edad) => edad < 0 || edad > EDAD_MAXIMA) || precioHora < 0;
}

/**
 * Devuelve el primer error o null si todo está bien.
 * Error: { idCampo, mensaje } (marca ese campo) o { tipo: 'tarifas', mensaje }.
 */
export function validarPerfil(perfil, rol) {
  if ('nombre' in perfil && !perfil.nombre) {
    return { idCampo: 'campoNombre', mensaje: t('error.nombreVacio') };
  }
  if (perfil.edad !== null && perfil.edad !== undefined) {
    const edadMinima = rol === ROLES.CANGURO ? EDAD_MINIMA_CANGURO : EDAD_MINIMA_FAMILIA;
    if (perfil.edad < edadMinima || perfil.edad > 99) {
      return { idCampo: 'campoEdad', mensaje: t('error.edadMinima', { edad: edadMinima }) };
    }
  }
  if (perfil.tarifas?.some(tarifaEstaIncompleta)) {
    return { tipo: 'tarifas', mensaje: t('error.tarifaIncompleta') };
  }
  if (perfil.tarifas?.some(tarifaFueraDeRango)) {
    return { tipo: 'tarifas', mensaje: t('error.tarifaFueraDeRango') };
  }
  if (perfil.tarifas?.some((tarifa) => tarifa.edadMinima > tarifa.edadMaxima)) {
    return { tipo: 'tarifas', mensaje: t('error.tarifaAlReves') };
  }
  return null;
}

/** Marca en rojo lo que está mal (un campo o las filas de precio) y lleva la vista ahí */
export function mostrarErrorFormulario(formulario, error) {
  limpiarErroresFormulario(formulario);

  if (error.idCampo) {
    marcarCampoConError(formulario.querySelector(`#${error.idCampo}`), error.mensaje);
    enfocarPrimerError(formulario);
    return;
  }

  if (error.tipo === 'tarifas') {
    formulario.querySelectorAll('.fila-tarifa').forEach((fila) => {
      const valores = [...fila.querySelectorAll('input')].map((entrada) => entrada.value);
      const rellenos = valores.filter((valor) => valor !== '').length;
      const edadAlReves = rellenos === 3 && Number(valores[0]) > Number(valores[1]);
      const [edadMinima, edadMaxima, precioHora] = valores.map(Number);
      if ((rellenos > 0 && rellenos < 3) || edadAlReves || tarifaFueraDeRango({ edadMinima, edadMaxima, precioHora })) {
        fila.classList.add('fila-tarifa--error');
      }
    });
  }

  const mensajeGeneral = formulario.querySelector('#mensajeErrorFormulario');
  mensajeGeneral.textContent = error.mensaje;
  mensajeGeneral.hidden = false;
  (formulario.querySelector('.fila-tarifa--error') ?? mensajeGeneral)
    .scrollIntoView({ behavior: 'smooth', block: 'center' });
}
