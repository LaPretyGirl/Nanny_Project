/* =========================================================
   PANTALLA: PEDIR CANGURO (contratar)
   #/contratar/ID → una familia pide a una canguro un día y unas horas.
   La canguro lo verá en "Mis reservas" y podrá aceptar o rechazar.
   Sin pagos: el dinero se acuerda fuera de la app.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { pedirContratacion } from '../datos/contrataciones.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { ROLES } from '../datos/constantes.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import {
  marcarCampoConError, limpiarErroresFormulario, limpiarErrorCampo, enfocarPrimerError,
} from '../componentes/validacionCampos.js';
import { escaparHtml, obtenerFechaDeHoy } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

const MAXIMO_NINOS = 10;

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
          <label class="campo">
            <span class="campo__etiqueta">${t('contratar.dia')}</span>
            <input class="campo__entrada" type="date" name="fecha" id="campoFechaContratacion" min="${obtenerFechaDeHoy()}">
          </label>
          <div class="formulario__fila">
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.desde')}</span>
              <input class="campo__entrada" type="time" name="horaInicio" id="campoHoraInicio" step="900">
            </label>
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.hasta')}</span>
              <input class="campo__entrada" type="time" name="horaFin" id="campoHoraFin" step="900">
            </label>
          </div>
          <p class="campo__ayuda">${t('contratar.ayudaNoche')}</p>
          <div class="formulario__fila">
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.numeroNinos')}</span>
              <input class="campo__entrada" type="number" name="numeroNinos" id="campoNumeroNinos" min="1" max="${MAXIMO_NINOS}" value="1">
            </label>
            <label class="campo">
              <span class="campo__etiqueta">${t('contratar.edades')}</span>
              <input class="campo__entrada" type="text" name="edadesNinos" id="campoEdadesContratacion" maxlength="100"
                     placeholder="${t('formulario.edadesNinosEjemplo')}" value="${escaparHtml(usuarioActual.edadesNinos ?? '')}">
            </label>
          </div>
          <label class="campo">
            <span class="campo__etiqueta">${t('contratar.notas')}</span>
            <textarea class="campo__entrada" name="notas" id="campoNotasContratacion" maxlength="1000"
                      placeholder="${t('contratar.notasEjemplo')}"></textarea>
          </label>
        </fieldset>

        <p class="aviso-dinero">💶 ${t('contratar.avisoDinero')}</p>

        <button type="submit" id="botonEnviarPeticion" class="boton boton--principal boton--ancho">${t('contratar.enviar')}</button>
      </form>
    </section>`;

  const formulario = contenedor.querySelector('#formularioContratar');
  // Al corregir un campo en rojo, se le quita el rojo
  formulario.addEventListener('input', (evento) => {
    if (evento.target.getAttribute('aria-invalid') === 'true') limpiarErrorCampo(evento.target);
  });
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const datos = new FormData(formulario);
    const peticion = {
      familiaId: usuarioActual.id,
      canguroId: canguro.id,
      fecha: datos.get('fecha'),
      horaInicio: datos.get('horaInicio'),
      horaFin: datos.get('horaFin'),
      numeroNinos: Number(datos.get('numeroNinos')),
      edadesNinos: datos.get('edadesNinos') ?? '',
      notas: datos.get('notas') ?? '',
    };

    const campo = (id) => formulario.querySelector(id);
    if (!peticion.fecha) marcarCampoConError(campo('#campoFechaContratacion'), t('contratar.error.dia'));
    else if (peticion.fecha < obtenerFechaDeHoy()) marcarCampoConError(campo('#campoFechaContratacion'), t('contratar.error.diaPasado'));
    if (!peticion.horaInicio) marcarCampoConError(campo('#campoHoraInicio'), t('contratar.error.hora'));
    if (!peticion.horaFin) marcarCampoConError(campo('#campoHoraFin'), t('contratar.error.hora'));
    if (peticion.horaInicio && peticion.horaInicio === peticion.horaFin) marcarCampoConError(campo('#campoHoraFin'), t('contratar.error.mismaHora'));
    if (!(peticion.numeroNinos >= 1 && peticion.numeroNinos <= MAXIMO_NINOS)) {
      marcarCampoConError(campo('#campoNumeroNinos'), t('contratar.error.ninos', { maximo: MAXIMO_NINOS }));
    }
    if (formulario.querySelector('.campo--error')) {
      enfocarPrimerError(formulario);
      return;
    }

    const botonEnviar = formulario.querySelector('#botonEnviarPeticion');
    ponerBotonCargando(botonEnviar, true);
    try {
      await pedirContratacion(peticion);
    } catch {
      ponerBotonCargando(botonEnviar, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('contratar.enviada', { nombre: canguro.nombre }), 'exito');
    navegarA('contrataciones');
  });
}
