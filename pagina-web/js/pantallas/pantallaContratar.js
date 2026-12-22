/* =========================================================
   PANTALLA: PEDIR CANGURO (contratar)
   #/contratar/ID → una familia pide a una canguro un día y unas horas.
   La canguro lo verá en "Mis reservas" y podrá aceptar o rechazar.
   Enseña un precio aproximado, pero sin pagos: el dinero se
   acuerda fuera de la app.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { pedirContratacion, yaLaHePedidoAEsaHora, ERRORES_DE_HORARIO } from '../datos/contrataciones.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { ROLES } from '../datos/constantes.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import {
  marcarCampoConError, limpiarErroresFormulario, limpiarErrorCampo, enfocarPrimerError,
} from '../componentes/validacionCampos.js';
import {
  crearHtmlSelectorNinos, activarSelectorNinos, obtenerEdadesElegidas, MAXIMO_NINOS,
} from '../componentes/selectorNinos.js';
import { calcularPrecioEstimado } from '../logica/precioEstimado.js';
import { leerEdades, escribirEdades, formatearListaEdades } from '../utilidades/edadesNinos.js';
import {
  escaparHtml, obtenerFechaDeHoy, formatearImporte, formatearNumero, formatearPrecio,
} from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

/** "💶 Precio aproximado: 37,50 €" con la cuenta debajo; se actualiza al cambiar horas o niños */
function crearHtmlPrecioEstimado(canguro, datos) {
  const cabecera = `<span>💶 ${t('precio.aproximado')}</span>`;
  if (!canguro.tarifas?.length) return `${cabecera}<small>${t('precio.sinTarifas')}</small>`;
  const precio = calcularPrecioEstimado(canguro, datos);
  if (!precio) return `${cabecera}<small>${t('precio.faltanDatos')}</small>`;
  if (precio.edadesSinPrecio.length) {
    return `${cabecera}<small>${t('precio.edadSinTarifa', { edades: formatearListaEdades(precio.edadesSinPrecio) })}</small>`;
  }
  return `
    ${cabecera}<strong>${formatearImporte(precio.total)}</strong>
    <small>${t('precio.cuenta', { horas: formatearNumero(precio.horas, 2), precio: formatearPrecio(precio.precioPorHora) })}</small>`;
}

/** ¿Puede esta persona pedir a esta canguro? Devuelve la clave del motivo si NO puede */
export function obtenerMotivoNoPuedeContratar(usuarioActual, canguro) {
  if (usuarioActual.rol !== ROLES.CLIENTE) return 'contratar.soloFamilias';
  if (canguro.esEjemplo) return 'contratar.esEjemplo';
  if (hayBloqueoEntre(usuarioActual.id, canguro.id)) return 'contratar.bloqueado';
  return null;
}

export function pintarPantallaContratar(contenedor, canguroId) {
  const usuarioActual = obtenerUsuarioActual();
  const canguro = obtenerUsuarioPorId(canguroId);

  if (!canguro || canguro.rol !== ROLES.CANGURO) {
    mostrarAviso(t('detalle.perfilNoExiste'), 'error');
    navegarA('busqueda');
    return;
  }
  const motivoNoPuede = obtenerMotivoNoPuedeContratar(usuarioActual, canguro);
  if (motivoNoPuede) {
    mostrarAviso(t(motivoNoPuede), 'error');
    navegarA(`canguro/${canguro.id}`);
    return;
  }

  contenedor.innerHTML = `
    <section class="pantalla pantalla-contratar">
      <header class="cabecera-pantalla">
        <a href="#/canguro/${encodeURIComponent(canguro.id)}" id="botonVolverCanguro" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t('contratar.titulo')}</h1>
      </header>

      <div class="tarjeta contratar__canguro">
        ${crearHtmlAvatar(canguro, 'mediano')}
        <div>
          <strong>${escaparHtml(canguro.nombre)}</strong>
          <p class="texto-suave">${t('contratar.explicacion')}</p>
        </div>
      </div>

      <form id="formularioContratar" class="formulario" novalidate>
        <fieldset class="formulario__grupo">
          <legend>📅 ${t('contratar.cuando')}</legend>
          <label class="campo">
            <span class="campo__etiqueta">${t('contratar.dia')}</span>
            <input class="campo__entrada" type="date" name="fecha" id="campoFechaContratacion" min="${obtenerFechaDeHoy()}">
          </label>
          <div class="formulario__fila">
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.desde')}</span>
              <input class="campo__entrada" type="time" name="horaInicio" id="campoHoraInicio">
            </label>
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.hasta')}</span>
              <input class="campo__entrada" type="time" name="horaFin" id="campoHoraFin">
            </label>
          </div>
          <p class="campo__ayuda">${t('contratar.ayudaNoche')}</p>
        </fieldset>

        <fieldset class="formulario__grupo">
          <legend>👧 ${t('contratar.quien')}</legend>
          ${crearHtmlSelectorNinos(leerEdades(usuarioActual.edadesNinos).slice(0, MAXIMO_NINOS))}
        </fieldset>

        <fieldset class="formulario__grupo">
          <legend>📝 ${t('contratar.notas')}</legend>
          <label class="campo">
            <textarea class="campo__entrada" name="notas" id="campoNotasContratacion" maxlength="1000" aria-label="${t('contratar.notas')}"
                      placeholder="${t('contratar.notasEjemplo')}"></textarea>
          </label>
        </fieldset>

        <div id="precioEstimado" class="precio-estimado" aria-live="polite"></div>
        <p class="aviso-dinero">💶 ${t('contratar.avisoDinero')}</p>

        <button type="submit" id="botonEnviarPeticion" class="boton boton--principal boton--ancho">${t('contratar.enviar')}</button>
      </form>
    </section>`;

  const formulario = contenedor.querySelector('#formularioContratar');
  const actualizarPrecio = () => {
    formulario.querySelector('#precioEstimado').innerHTML = crearHtmlPrecioEstimado(canguro, {
      edades: obtenerEdadesElegidas(formulario),
      horaInicio: formulario.elements.horaInicio.value,
      horaFin: formulario.elements.horaFin.value,
    });
  };
  activarSelectorNinos(formulario, actualizarPrecio);
  actualizarPrecio();

  // Al corregir un campo en rojo, se le quita el rojo
  formulario.addEventListener('input', (evento) => {
    actualizarPrecio();
    // El error de horario ocupado sale en "Desde": se quita al cambiar el día o cualquiera de las horas
    if (['fecha', 'horaFin'].includes(evento.target.name)) limpiarErrorCampo(formulario.elements.horaInicio);
    if (evento.target.getAttribute('aria-invalid') === 'true') limpiarErrorCampo(evento.target);
  });
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const datos = new FormData(formulario);
    const edades = obtenerEdadesElegidas(formulario);
    const peticion = {
      familiaId: usuarioActual.id,
      canguroId: canguro.id,
      fecha: datos.get('fecha'),
      horaInicio: datos.get('horaInicio'),
      horaFin: datos.get('horaFin'),
      numeroNinos: edades.length,
      edadesNinos: escribirEdades(edades),
      notas: datos.get('notas') ?? '',
    };

    const campo = (id) => formulario.querySelector(id);
    if (!peticion.fecha) marcarCampoConError(campo('#campoFechaContratacion'), t('contratar.error.dia'));
    else if (peticion.fecha < obtenerFechaDeHoy()) marcarCampoConError(campo('#campoFechaContratacion'), t('contratar.error.diaPasado'));
    if (!peticion.horaInicio) marcarCampoConError(campo('#campoHoraInicio'), t('contratar.error.hora'));
    if (!peticion.horaFin) marcarCampoConError(campo('#campoHoraFin'), t('contratar.error.hora'));
    if (peticion.horaInicio && peticion.horaInicio === peticion.horaFin) marcarCampoConError(campo('#campoHoraFin'), t('contratar.error.mismaHora'));
    formulario.querySelectorAll('[name="edadNino"]').forEach((entrada) => {
      if (entrada.value === '') marcarCampoConError(entrada, t('contratar.error.edad'));
    });
    if (!formulario.querySelector('.campo--error') && yaLaHePedidoAEsaHora(peticion)) {
      marcarCampoConError(campo('#campoHoraInicio'), t('contratar.error.yaPedida'));
    }
    if (formulario.querySelector('.campo--error')) {
      enfocarPrimerError(formulario);
      return;
    }

    const botonEnviar = formulario.querySelector('#botonEnviarPeticion');
    ponerBotonCargando(botonEnviar, true);
    try {
      await pedirContratacion(peticion);
    } catch (error) {
      ponerBotonCargando(botonEnviar, false);
      const errorDeHorario = {
        [ERRORES_DE_HORARIO.YA_PEDIDA]: 'contratar.error.yaPedida',
        [ERRORES_DE_HORARIO.CANGURO_OCUPADA]: 'contratar.error.ocupada',
      }[error.code];
      if (errorDeHorario) {
        marcarCampoConError(campo('#campoHoraInicio'), t(errorDeHorario));
        enfocarPrimerError(formulario);
        return;
      }
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('contratar.enviada', { nombre: canguro.nombre }), 'exito');
    navegarA('contrataciones');
  });
}
