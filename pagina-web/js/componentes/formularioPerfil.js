/* =========================================================
   FORMULARIO DE PERFIL
   El mismo formulario sirve para registrarse y para editar.
   Cambia según el rol: canguro (precios, zonas, horarios...)
   o cliente (familia, edades de los niños).

   Funciones:
   - crearHtmlFormularioPerfil(): devuelve el HTML
   - activarFormularioPerfil():   foto + añadir/quitar tarifas
   - leerDatosFormularioPerfil(): convierte el formulario en objeto
   - validarPerfil():             devuelve el primer error o null
   - mostrarErrorFormulario():    enseña el error encima del botón
   ========================================================= */

import { crearHtmlAvatar } from './avatar.js';
import { crearHtmlGrupoChips } from './grupoChips.js';
import { mostrarAviso } from './aviso.js';
import { escaparHtml } from '../utilidades/texto.js';
import { redimensionarFoto } from '../utilidades/imagen.js';
import {
  ROLES, PUEBLOS_MENORCA, IDIOMAS, OPCIONES_DISPONIBILIDAD, VEHICULOS, GENEROS,
} from '../datos/constantes.js';

const EDAD_MINIMA_CANGURO = 16;
const LONGITUD_MINIMA_CONTRASENA = 6;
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
      <label>De <input type="number" name="tarifaEdadMinima" min="0" max="17" value="${escaparHtml(tarifa.edadMinima)}" aria-label="Edad mínima"></label>
      <label>a <input type="number" name="tarifaEdadMaxima" min="0" max="17" value="${escaparHtml(tarifa.edadMaxima)}" aria-label="Edad máxima"> años</label>
      <label><input type="number" name="tarifaPrecioHora" min="0" step="0.5" value="${escaparHtml(tarifa.precioHora)}" aria-label="Precio por hora"> €/h</label>
      <button type="button" class="boton-icono" data-accion="quitarTarifa" aria-label="Quitar esta franja">✕</button>
    </div>`;
}

function crearHtmlCamposCuenta() {
  return `
    <fieldset class="formulario__grupo">
      <legend>Tu cuenta</legend>
      <label class="campo">
        <span class="campo__etiqueta">Email</span>
        <input class="campo__entrada" type="email" name="email" id="campoEmail" autocomplete="email" required>
      </label>
      <label class="campo">
        <span class="campo__etiqueta">Contraseña</span>
        <input class="campo__entrada" type="password" name="contrasena" id="campoContrasena"
               autocomplete="new-password" minlength="${LONGITUD_MINIMA_CONTRASENA}" required>
        <span class="campo__ayuda">Mínimo ${LONGITUD_MINIMA_CONTRASENA} caracteres.</span>
      </label>
    </fieldset>`;
}

function crearHtmlCamposCanguro(usuario) {
  const tarifas = usuario.tarifas?.length ? usuario.tarifas : [TARIFA_VACIA];
  return `
    <fieldset class="formulario__grupo">
      <legend>Precios por edad del niño</legend>
      <p class="campo__ayuda">Pon una franja por cada precio. Ej: de 0 a 2 años, 12 €/h.</p>
      <div id="listaTarifas" class="lista-tarifas">
        ${tarifas.map(crearHtmlFilaTarifa).join('')}
      </div>
      <button type="button" id="botonAnadirTarifa" class="boton boton--suave boton--pequeno">+ Añadir otra franja</button>
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>¿Dónde haces de canguro?</legend>
      <p class="campo__ayuda">Solo te recomendaremos a familias de estos pueblos.</p>
      ${crearHtmlGrupoChips({ nombre: 'zonas', lista: PUEBLOS_MENORCA, seleccion: usuario.zonas ?? [], idContenedor: 'campoZonas' })}
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>¿Cuándo estás disponible?</legend>
      ${crearHtmlGrupoChips({ nombre: 'disponibilidad', lista: OPCIONES_DISPONIBILIDAD, seleccion: usuario.disponibilidad ?? [], idContenedor: 'campoDisponibilidad' })}
    </fieldset>

    <fieldset class="formulario__grupo">
      <legend>Transporte y experiencia</legend>
      ${crearHtmlGrupoChips({ nombre: 'vehiculos', lista: VEHICULOS, seleccion: usuario.vehiculos ?? [], idContenedor: 'campoVehiculos' })}
      <label class="campo">
        <span class="campo__etiqueta">Años de experiencia cuidando niños</span>
        <input class="campo__entrada" type="number" name="experienciaAnos" id="campoExperiencia" min="0" max="60"
               value="${escaparHtml(usuario.experienciaAnos ?? '')}">
      </label>
    </fieldset>`;
}

function crearHtmlCamposCliente(usuario) {
  return `
    <fieldset class="formulario__grupo">
      <legend>Tu familia</legend>
      <label class="campo">
        <span class="campo__etiqueta">Edades de los niños</span>
        <input class="campo__entrada" type="text" name="edadesNinos" id="campoEdadesNinos"
               placeholder="Ej: 3 y 6 años" value="${escaparHtml(usuario.edadesNinos ?? '')}">
      </label>
    </fieldset>`;
}

/**
 * @param {object} opciones
 * @param {object} opciones.usuario    datos actuales (vacío al registrarse)
 * @param {string} opciones.rol        ROLES.CANGURO o ROLES.CLIENTE
 * @param {boolean} opciones.esRegistro  si true, pide email y contraseña
 */
export function crearHtmlFormularioPerfil({ usuario = {}, rol, esRegistro = false }) {
  const esCanguro = rol === ROLES.CANGURO;
  return `
    <form id="formularioPerfil" class="formulario" novalidate>
      <div class="campo-foto">
        <div id="vistaPreviaFoto">${crearHtmlAvatar(usuario, 'grande')}</div>
        <label class="boton boton--secundario boton--pequeno">
          📷 ${usuario.foto ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" id="campoFoto" accept="image/*" hidden>
        </label>
        <input type="hidden" name="foto" id="campoFotoDatos" value="${escaparHtml(usuario.foto ?? '')}">
      </div>

      ${esRegistro ? crearHtmlCamposCuenta() : ''}

      <fieldset class="formulario__grupo">
        <legend>Sobre ti</legend>
        <label class="campo">
          <span class="campo__etiqueta">Nombre</span>
          <input class="campo__entrada" type="text" name="nombre" id="campoNombre" autocomplete="given-name"
                 value="${escaparHtml(usuario.nombre ?? '')}" required>
        </label>
        <div class="formulario__fila">
          <label class="campo">
            <span class="campo__etiqueta">Edad</span>
            <input class="campo__entrada" type="number" name="edad" id="campoEdad" min="${esCanguro ? EDAD_MINIMA_CANGURO : 18}" max="99"
                   value="${escaparHtml(usuario.edad ?? '')}">
          </label>
          <label class="campo">
            <span class="campo__etiqueta">Género</span>
            <select class="campo__entrada" name="genero" id="campoGenero">
              ${crearHtmlOpcionesSelect(GENEROS, usuario.genero, 'Elegir…')}
            </select>
          </label>
        </div>
        <label class="campo">
          <span class="campo__etiqueta">¿Dónde vives?</span>
          <select class="campo__entrada" name="pueblo" id="campoPueblo">
            ${crearHtmlOpcionesSelect(PUEBLOS_MENORCA, usuario.pueblo, 'Elegir pueblo…')}
          </select>
        </label>
        <label class="campo">
          <span class="campo__etiqueta">${esCanguro ? 'Preséntate' : 'Cuéntanos sobre tu familia'}</span>
          <textarea class="campo__entrada" name="descripcion" id="campoDescripcion" maxlength="600"
            placeholder="${esCanguro ? 'Ej: Tengo 30 años, estudio Magisterio, me encantan las manualidades…' : 'Ej: Somos una familia de Maó con dos peques muy movidos…'}">${escaparHtml(usuario.descripcion ?? '')}</textarea>
        </label>
        <div class="campo">
          <span class="campo__etiqueta">Idiomas</span>
          ${crearHtmlGrupoChips({ nombre: 'idiomas', lista: IDIOMAS, seleccion: usuario.idiomas ?? [], idContenedor: 'campoIdiomas' })}
        </div>
      </fieldset>

      ${esCanguro ? crearHtmlCamposCanguro(usuario) : crearHtmlCamposCliente(usuario)}

      <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
      <button type="submit" id="botonGuardarPerfil" class="boton boton--principal boton--ancho">
        ${esRegistro ? 'Crear mi cuenta' : 'Guardar cambios'}
      </button>
    </form>`;
}

/* =========================================================
   COMPORTAMIENTO
   ========================================================= */

export function activarFormularioPerfil(formulario) {
  // --- Foto: al elegirla, se reduce y se enseña ---
  const campoFoto = formulario.querySelector('#campoFoto');
  campoFoto.addEventListener('change', async () => {
    try {
      const fotoDatos = await redimensionarFoto(campoFoto.files[0]);
      formulario.querySelector('#campoFotoDatos').value = fotoDatos;
      const nombre = formulario.querySelector('#campoNombre').value;
      formulario.querySelector('#vistaPreviaFoto').innerHTML = crearHtmlAvatar({ foto: fotoDatos, nombre }, 'grande');
    } catch (error) {
      mostrarAviso(error.message, 'error');
    }
  });

  // --- Tarifas (solo existe en canguros) ---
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

/** Lee todos los campos y devuelve el objeto con los datos del perfil */
export function leerDatosFormularioPerfil(formulario, rol) {
  const datos = new FormData(formulario);
  const numeroONull = (valor) => (valor === '' || valor === null ? null : Number(valor));

  const perfil = {
    nombre: (datos.get('nombre') ?? '').trim(),
    edad: numeroONull(datos.get('edad')),
    genero: datos.get('genero') || null,
    pueblo: datos.get('pueblo') || null,
    descripcion: (datos.get('descripcion') ?? '').trim(),
    idiomas: datos.getAll('idiomas'),
    foto: datos.get('foto') || null,
  };

  if (rol === ROLES.CANGURO) {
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
  } else {
    perfil.edadesNinos = (datos.get('edadesNinos') ?? '').trim();
  }

  return perfil;
}

/** Comprueba email y contraseña del registro. Devuelve el texto del error o null */
export function validarCuenta(email, contrasena) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Escribe un email válido.';
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    return `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`;
  }
  return null;
}

/** Devuelve el texto del primer error, o null si todo está bien */
export function validarPerfil(perfil, rol) {
  if (!perfil.nombre) return 'Escribe tu nombre.';
  if (!perfil.pueblo) return 'Elige el pueblo donde vives.';

  if (rol === ROLES.CANGURO) {
    if (!perfil.edad || perfil.edad < EDAD_MINIMA_CANGURO) {
      return `Para ser canguro tienes que tener al menos ${EDAD_MINIMA_CANGURO} años.`;
    }
    if (perfil.zonas.length === 0) return 'Elige al menos un pueblo donde hagas de canguro.';
    if (perfil.disponibilidad.length === 0) return 'Elige cuándo estás disponible.';
    if (perfil.tarifas.length === 0) return 'Añade al menos un precio.';
    const tarifaIncompleta = perfil.tarifas.find(
      (tarifa) => tarifa.edadMinima === null || tarifa.edadMaxima === null || tarifa.precioHora === null,
    );
    if (tarifaIncompleta) return 'Completa todas las franjas de precio (edad desde, hasta y €/h).';
    if (perfil.tarifas.some((tarifa) => tarifa.edadMinima > tarifa.edadMaxima)) {
      return 'En una franja de precio, la edad "de" es mayor que la edad "a".';
    }
  }
  return null;
}

export function mostrarErrorFormulario(formulario, mensaje) {
  const mensajeError = formulario.querySelector('#mensajeErrorFormulario');
  mensajeError.textContent = mensaje;
  mensajeError.hidden = false;
  mensajeError.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
