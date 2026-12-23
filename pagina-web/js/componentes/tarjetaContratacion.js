/* =========================================================
   TARJETA DE CONTRATACIÓN
   Una petición de canguro: quién, qué día, horas, niños,
   estado y los botones que tocan según quién la mira:

   Canguro + pendiente          → Aceptar / Rechazar
   Familia + pendiente          → Retirar petición
   Aceptada y sin terminar      → Cancelar (las dos; hay que escribir el motivo)
   Familia + aceptada terminada → Dejar (o cambiar) la reseña de ese servicio
   Siempre (sin bloqueo)        → Escribir (abre el chat)

   Varios días pedidos a la vez salen en una sola tarjeta, para
   contestarlos todos de golpe o abrirla e ir día a día.
   ========================================================= */

import {
  ESTADOS_CONTRATACION, haTerminado, cambiarEstadoContratacion, cancelarReserva, sePuedeResenar, ERRORES_DE_HORARIO,
} from '../datos/contrataciones.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { obtenerResenaDeServicio } from '../datos/resenas.js';
import { obtenerOCrearChatEntre } from '../datos/chats.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { crearHtmlAvatar } from './avatar.js';
import { preguntar } from './dialogo.js';
import { mostrarAviso } from './aviso.js';
import { ponerBotonCargando } from './botonCargando.js';
import {
  escaparHtml, formatearDiaCorto, formatearDiaSemana, formatearImporte,
} from '../utilidades/texto.js';
import { formatearEdades, contarACuidar } from '../utilidades/edadesNinos.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t, contarConPlural } from '../idiomas/idiomas.js';

/** Estado → color de la etiqueta */
const COLOR_POR_ESTADO = {
  pendiente: 'mantequilla',
  aceptada: 'aguamarina',
  rechazada: 'rosa',
  cancelada: 'rosa',
  terminada: 'cielo',
};

/** 'terminada' no existe en Supabase: es una aceptada cuya hora de fin ya ha pasado */
function obtenerEstadoVisible(contratacion) {
  return contratacion.estado === ESTADOS_CONTRATACION.ACEPTADA && haTerminado(contratacion)
    ? 'terminada'
    : contratacion.estado;
}

function crearHtmlBotonesAcciones(contratacion, miId) {
  const soyCanguro = contratacion.canguroId === miId;
  const otroId = soyCanguro ? contratacion.familiaId : contratacion.canguroId;
  const terminada = haTerminado(contratacion);
  const boton = (accion, texto, clase) =>
    `<button type="button" class="boton ${clase} boton--pequeno" data-accion="${accion}" data-id="${contratacion.id}">${texto}</button>`;

  const botones = [];
  if (contratacion.estado === ESTADOS_CONTRATACION.PENDIENTE && !terminada) {
    if (soyCanguro) {
      botones.push(boton('aceptar', `✓ ${t('contrataciones.aceptar')}`, 'boton--principal'));
      botones.push(boton('rechazar', t('contrataciones.rechazar'), 'boton--secundario'));
    } else {
      botones.push(boton('retirar', t('contrataciones.retirar'), 'boton--secundario'));
    }
  }
  if (contratacion.estado === ESTADOS_CONTRATACION.ACEPTADA && !terminada) {
    botones.push(boton('cancelar', t('contrataciones.cancelar'), 'boton--secundario'));
  }
  if (sePuedeResenar(contratacion, miId)) {
    const yaResenada = obtenerResenaDeServicio(contratacion.id);
    botones.push(`<a href="#/resena/${encodeURIComponent(contratacion.id)}" class="boton ${yaResenada ? 'boton--secundario' : 'boton--principal'} boton--pequeno">⭐ ${t(yaResenada ? 'contrataciones.cambiarResena' : 'contrataciones.dejarResena')}</a>`);
  }
  if (!hayBloqueoEntre(miId, otroId)) {
    botones.push(boton('escribir', `💬 ${t('contrataciones.escribir')}`, 'boton--suave'));
  }
  return botones.join('');
}

export function crearHtmlTarjetaContratacion(contratacion, miId) {
  const soyCanguro = contratacion.canguroId === miId;
  const otraPersona = obtenerUsuarioPorId(soyCanguro ? contratacion.familiaId : contratacion.canguroId)
    ?? { nombre: t('comun.usuarioEliminado') };
  const estadoVisible = obtenerEstadoVisible(contratacion);
  const nombreHtml = soyCanguro
    ? `<strong>${escaparHtml(otraPersona.nombre)}</strong>`
    : `<a href="#/canguro/${encodeURIComponent(contratacion.canguroId)}"><strong>${escaparHtml(otraPersona.nombre)}</strong></a>`;

  return `
    <article class="tarjeta tarjeta-contratacion" data-estado="${estadoVisible}">
      <header class="tarjeta-contratacion__cabecera">
        ${crearHtmlAvatar(otraPersona, 'pequeno')}
        <div class="tarjeta-contratacion__persona">
          ${nombreHtml}
          <small class="texto-suave">${t(soyCanguro ? 'contrataciones.teLaPide' : 'contrataciones.leHasPedido')}</small>
        </div>
        <span class="etiqueta etiqueta--${COLOR_POR_ESTADO[estadoVisible]}">${t(`contrataciones.estado.${estadoVisible}`)}</span>
      </header>
      <p class="tarjeta-contratacion__cuando">
        📅 ${escaparHtml(formatearDiaSemana(contratacion.fecha))} · 🕒 ${escaparHtml(contratacion.horaInicio)}–${escaparHtml(contratacion.horaFin)}
      </p>
      <p class="tarjeta-contratacion__ninos">
        👧 ${contarACuidar(contratacion.numeroNinos, contratacion.edadesNinos)}${contratacion.edadesNinos ? ` · ${escaparHtml(formatearEdades(contratacion.edadesNinos))}` : ''}
      </p>
      ${contratacion.precioEstimado !== null ? `<p class="tarjeta-contratacion__precio">💶 ${t('precio.aproximado')}: <strong>${formatearImporte(contratacion.precioEstimado)}</strong></p>` : ''}
      ${contratacion.notas ? `<p class="tarjeta-contratacion__notas">“${escaparHtml(contratacion.notas)}”</p>` : ''}
      ${contratacion.motivoCancelacion ? `
        <p class="tarjeta-contratacion__motivo"><strong>${contratacion.canceladaPor === miId ? t('contrataciones.cancelasteTu') : t('contrataciones.canceloOtra', { nombre: escaparHtml(otraPersona.nombre) })}</strong> ${escaparHtml(contratacion.motivoCancelacion)}</p>` : ''}
      <div class="tarjeta-contratacion__acciones">${crearHtmlBotonesAcciones(contratacion, miId)}</div>
    </article>`;
}

/** Varios días pedidos a la vez y todavía por contestar */
export function crearHtmlTarjetaVariosDias(grupo, miId) {
  const [primera] = grupo;
  const soyCanguro = primera.canguroId === miId;
  const otraPersona = obtenerUsuarioPorId(soyCanguro ? primera.familiaId : primera.canguroId)
    ?? { nombre: t('comun.usuarioEliminado') };
  const ids = grupo.map((una) => una.id).join(',');
  const boton = (accion, texto, clase) =>
    `<button type="button" class="boton ${clase} boton--pequeno" data-accion="${accion}" data-id="${ids}">${texto}</button>`;
  const conPrecio = grupo.every((una) => una.precioEstimado !== null);
  const mismasHoras = grupo.every((una) => una.horaInicio === primera.horaInicio && una.horaFin === primera.horaFin);
  const total = grupo.reduce((suma, una) => suma + una.precioEstimado, 0);

  return `
    <article class="tarjeta tarjeta-contratacion" data-estado="pendiente" data-grupo>
      <header class="tarjeta-contratacion__cabecera">
        ${crearHtmlAvatar(otraPersona, 'pequeno')}
        <div class="tarjeta-contratacion__persona">
          <strong>${escaparHtml(otraPersona.nombre)}</strong>
          <small class="texto-suave">${t(soyCanguro ? 'contrataciones.teLaPide' : 'contrataciones.leHasPedido')}</small>
        </div>
        <span class="etiqueta etiqueta--mantequilla">${contarConPlural(grupo.length, 'plural.dias')}</span>
      </header>
      ${mismasHoras ? `
        <p class="tarjeta-contratacion__cuando">📅 ${grupo.map((una) => escaparHtml(formatearDiaCorto(una.fecha))).join(' · ')}</p>
        <p class="tarjeta-contratacion__cuando">🕒 ${escaparHtml(primera.horaInicio)}–${escaparHtml(primera.horaFin)}</p>`
    : grupo.map((una) => `<p class="tarjeta-contratacion__cuando">📅 ${escaparHtml(formatearDiaCorto(una.fecha))} · 🕒 ${escaparHtml(una.horaInicio)}–${escaparHtml(una.horaFin)}</p>`).join('')}
      <p>👧 ${contarACuidar(primera.numeroNinos, primera.edadesNinos)}${primera.edadesNinos ? ` · ${escaparHtml(formatearEdades(primera.edadesNinos))}` : ''}</p>
      ${conPrecio ? `<p>💶 ${t('precio.aproximado')}: <strong>${formatearImporte(total)}</strong></p>` : ''}
      ${primera.notas ? `<p class="tarjeta-contratacion__notas">“${escaparHtml(primera.notas)}”</p>` : ''}
      <div class="tarjeta-contratacion__acciones">
        ${soyCanguro
    ? boton('aceptar', `✓ ${t('reservas.aceptarTodos')}`, 'boton--principal') + boton('rechazar', t('reservas.rechazarTodos'), 'boton--secundario')
    : boton('retirar', t('reservas.retirarTodos'), 'boton--secundario')}
      </div>
      <details class="reservas__no-hechas">
        <summary>${t('reservas.diaADia')}</summary>
        <div class="lista-contrataciones">${grupo.map((una) => crearHtmlTarjetaContratacion(una, miId)).join('')}</div>
      </details>
    </article>`;
}

/** Botón pulsado → estado nuevo en Supabase */
const ESTADO_POR_ACCION = {
  aceptar: ESTADOS_CONTRATACION.ACEPTADA,
  rechazar: ESTADOS_CONTRATACION.RECHAZADA,
  retirar: ESTADOS_CONTRATACION.CANCELADA,
};

/** Pide el motivo, cancela y abre el chat, donde la otra persona ya lo tiene escrito */
async function cancelarExplicando(contratacion, boton, alCambiar) {
  const motivo = await preguntar({
    titulo: t('contrataciones.cancelar.titulo'),
    texto: t('contrataciones.cancelar.texto'),
    textoBoton: t('contrataciones.cancelar.boton'),
    campo: {
      etiqueta: t('contrataciones.cancelar.motivo'),
      ejemplo: t('contrataciones.cancelar.ejemplo'),
      error: t('contrataciones.cancelar.error'),
    },
  });
  if (!motivo) return;
  ponerBotonCargando(boton, true);
  let chatId;
  try {
    chatId = await cancelarReserva(contratacion.id, motivo, t('contrataciones.cancelar.mensaje', {
      dia: formatearDiaSemana(contratacion.fecha), hora: contratacion.horaInicio, motivo,
    }));
  } catch {
    ponerBotonCargando(boton, false);
    mostrarAviso(t('error.conexion'), 'error');
    return;
  }
  mostrarAviso(t('contrataciones.hecho.cancelar'), 'exito');
  if (chatId) navegarA(`chats/${chatId}`);
  else alCambiar();
}

/** Un solo "escuchador" para todos los botones de las tarjetas. alCambiar: volver a pintar */
export function activarTarjetasContratacion(contenedor, contrataciones, miId, alCambiar) {
  contenedor.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const elegidas = boton.dataset.id.split(',').map((id) => contrataciones.find((una) => una.id === id));
    const [contratacion] = elegidas; // casi siempre es una; varias, en la tarjeta de varios días
    const accion = boton.dataset.accion;

    if (accion === 'escribir') {
      const otroId = contratacion.canguroId === miId ? contratacion.familiaId : contratacion.canguroId;
      ponerBotonCargando(boton, true);
      try {
        const chat = await obtenerOCrearChatEntre(miId, otroId);
        navegarA(`chats/${chat.id}`);
      } catch {
        ponerBotonCargando(boton, false);
        mostrarAviso(t('error.conexion'), 'error');
      }
      return;
    }

    if (accion === 'cancelar') {
      await cancelarExplicando(contratacion, boton, alCambiar);
      return;
    }
    if (['rechazar', 'retirar'].includes(accion)) {
      const seguro = await preguntar({ titulo: t(`contrataciones.confirmar.${accion}`), textoBoton: t(`contrataciones.${accion}`) });
      if (!seguro) return;
    }
    ponerBotonCargando(boton, true);
    const errores = [];
    for (const una of elegidas) {
      try {
        await cambiarEstadoContratacion(una.id, ESTADO_POR_ACCION[accion]);
      } catch (error) {
        const clave = error.code === ERRORES_DE_HORARIO.CANGURO_OCUPADA ? 'contrataciones.yaTienesOtra' : 'error.conexion';
        errores.push(`${elegidas.length > 1 ? `${formatearDiaCorto(una.fecha)}: ` : ''}${t(clave)}`);
      }
    }
    errores.forEach((texto) => mostrarAviso(texto, 'error'));
    if (errores.length < elegidas.length) mostrarAviso(t(`contrataciones.hecho.${accion}`), 'exito');
    alCambiar();
  });
}
