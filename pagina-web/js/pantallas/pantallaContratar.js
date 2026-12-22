/* =========================================================
   PANTALLA: PEDIR CANGURO (contratar)
   #/contratar/ID → una familia pide a una canguro uno o varios días
   (con las mismas horas o distintas cada día).
   La canguro lo verá en "Mis reservas" y podrá aceptar o rechazar.
   Enseña un precio aproximado, pero sin pagos: el dinero se
   acuerda fuera de la app.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { pedirVariosDias, yaLaHePedidoAEsaHora } from '../datos/contrataciones.js';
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
import { crearHtmlCalendarioDias, activarCalendarioDias } from '../componentes/calendarioDias.js';
import { crearHtmlHorasPorDia, activarHorasPorDia } from '../componentes/horasPorDia.js';
import { preguntar } from '../componentes/dialogo.js';
import { calcularPrecioEstimado } from '../logica/precioEstimado.js';
import {
  leerEdades, escribirEdades, formatearEdad, formatearListaEdades,
} from '../utilidades/edadesNinos.js';
import {
  escaparHtml, formatearDiaCorto, formatearImporte, formatearNumero, formatearPrecio,
} from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t, contarConPlural } from '../idiomas/idiomas.js';

/** "💶 Precio aproximado: 37,50 €" con la cuenta debajo; se actualiza al cambiar días, horas o niños */
function crearHtmlPrecioEstimado(canguro, horario, edades) {
  const cabecera = `<span>💶 ${t('precio.aproximado')}</span>`;
  if (!canguro.tarifas?.length) return `${cabecera}<small>${t('precio.sinTarifas')}</small>`;
  const precios = horario.map(({ horaInicio, horaFin }) => calcularPrecioEstimado(canguro, { edades, horaInicio, horaFin }));
  const [precio] = precios;
  if (!precio || precios.includes(null)) return `${cabecera}<small>${t('precio.faltanDatos')}</small>`;
  if (precio.edadesSinPrecio.length) {
    return `${cabecera}<small>${t('precio.edadSinTarifa', { edades: formatearListaEdades(precio.edadesSinPrecio) })}</small>`;
  }
  // Mismas horas: "5 días × 3 h × 10 €". Distintas: se suman todas las horas, "12 h × 10 €"
  const mismasHoras = precios.every((uno) => uno.horas === precio.horas);
  const horas = mismasHoras ? precio.horas : precios.reduce((suma, uno) => suma + uno.horas, 0);
  return `
    ${cabecera}<strong>${formatearImporte(precios.reduce((suma, uno) => suma + uno.total, 0))}</strong>
    <small>${mismasHoras && precios.length > 1 ? `${contarConPlural(precios.length, 'plural.dias')} × ` : ''}${t('precio.cuenta', { horas: formatearNumero(horas, 2), precio: formatearPrecio(precio.precioPorHora) })}</small>
    <small>👧 ${precio.porEdad.map((uno) => `${formatearEdad(uno.edad)}: ${t('ficha.precioHora', { precio: formatearPrecio(uno.precio) })}`).join(' + ')}</small>`;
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
          ${crearHtmlCalendarioDias()}
          ${crearHtmlHorasPorDia()}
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
    // Sin días elegidos todavía, se calcula para uno
    const [[desde, hasta]] = horas.obtenerEntradas();
    const horario = horas.obtenerHorario();
    formulario.querySelector('#precioEstimado').innerHTML = crearHtmlPrecioEstimado(
      canguro,
      horario.length ? horario : [{ horaInicio: desde.value, horaFin: hasta.value }],
      obtenerEdadesElegidas(formulario),
    );
  };
  const zonaCalendario = formulario.querySelector('#calendarioDias');
  const horas = activarHorasPorDia(formulario, () => actualizarPrecio());
  const calendario = activarCalendarioDias(formulario, () => {
    limpiarErrorCampo(zonaCalendario);
    horas.ponerDias(calendario.obtenerDias());
    actualizarPrecio();
  });
  activarSelectorNinos(formulario, actualizarPrecio);
  actualizarPrecio();

  // Al corregir un campo en rojo, se le quita el rojo
  formulario.addEventListener('input', (evento) => {
    actualizarPrecio();
    // Los días que chocan se marcan en el calendario: al cambiar las horas pueden dejar de chocar
    if (evento.target.type === 'time') limpiarErrorCampo(zonaCalendario);
    if (evento.target.getAttribute('aria-invalid') === 'true') limpiarErrorCampo(evento.target);
  });
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const datos = new FormData(formulario);
    const edades = obtenerEdadesElegidas(formulario);
    const horario = horas.obtenerHorario();
    const peticion = {
      familiaId: usuarioActual.id,
      canguroId: canguro.id,
      numeroNinos: edades.length,
      edadesNinos: escribirEdades(edades),
      notas: datos.get('notas') ?? '',
    };

    if (!horario.length) marcarCampoConError(zonaCalendario, t('contratar.error.dia'));
    horas.obtenerEntradas().forEach(([desde, hasta]) => {
      if (!desde.value) marcarCampoConError(desde, t('contratar.error.hora'));
      if (!hasta.value) marcarCampoConError(hasta, t('contratar.error.hora'));
      if (desde.value && desde.value === hasta.value) marcarCampoConError(hasta, t('contratar.error.mismaHora'));
    });
    formulario.querySelectorAll('[name="edadNino"]').forEach((entrada) => {
      if (entrada.value === '') marcarCampoConError(entrada, t('contratar.error.edad'));
    });
    if (!formulario.querySelector('.campo--error')) {
      const repetidos = horario.filter((dia) => yaLaHePedidoAEsaHora({ ...peticion, ...dia })).map((dia) => dia.fecha);
      if (repetidos.length) marcarCampoConError(zonaCalendario, `${t('contratar.error.yaPedida')} (${repetidos.map(formatearDiaCorto).join(' · ')})`);
    }
    if (formulario.querySelector('.campo--error')) {
      enfocarPrimerError(formulario);
      return;
    }

    const botonEnviar = formulario.querySelector('#botonEnviarPeticion');
    ponerBotonCargando(botonEnviar, true);
    const { pedidos, ocupados, repetidos, fallidos } = await pedirVariosDias(peticion, horario);
    ponerBotonCargando(botonEnviar, false);
    const problemas = [
      [ocupados, 'contratar.error.ocupada'], [repetidos, 'contratar.error.yaPedida'], [fallidos, 'error.conexion'],
    ].filter(([fechas]) => fechas.length)
      .map(([fechas, clave]) => `${fechas.map(formatearDiaCorto).join(' · ')}\n${t(clave)}`);

    if (!pedidos.length) {
      if (fallidos.length) mostrarAviso(t('error.conexion'), 'error');
      else {
        marcarCampoConError(zonaCalendario, t(ocupados.length ? 'contratar.error.ocupada' : 'contratar.error.yaPedida'));
        enfocarPrimerError(formulario);
      }
      return;
    }
    if (problemas.length) {
      await preguntar({
        titulo: t('contratar.algunosDias'), texto: problemas.join('\n\n'), textoBoton: t('tutorial.acabar'), esPeligro: false, soloInformar: true,
      });
    }
    mostrarAviso(t('contratar.enviada', { nombre: canguro.nombre }), 'exito');
    navegarA('contrataciones');
  });
}
