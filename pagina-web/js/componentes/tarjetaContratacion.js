/* =========================================================
   TARJETA DE CONTRATACIÓN
   Una petición de canguro: quién, qué día, horas, niños,
   estado y los botones que tocan según quién la mira:

   Canguro + pendiente          → Aceptar / Rechazar
   Familia + pendiente          → Retirar petición
   Aceptada y sin terminar      → Cancelar (las dos; hay que escribir el motivo)
   Familia + aceptada terminada → Dejar (o cambiar) la reseña de ese servicio
   Siempre (sin bloqueo)        → Escribir (abre el chat)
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
import { escaparHtml, formatearDiaSemana, formatearImporte } from '../utilidades/texto.js';
import { formatearEdades } from '../utilidades/edadesNinos.js';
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
        👧 ${contarConPlural(contratacion.numeroNinos, 'plural.ninos')}${contratacion.edadesNinos ? ` · ${escaparHtml(formatearEdades(contratacion.edadesNinos))}` : ''}
      </p>
      ${contratacion.precioEstimado !== null ? `<p class="tarjeta-contratacion__precio">💶 ${t('precio.aproximado')}: <strong>${formatearImporte(contratacion.precioEstimado)}</strong></p>` : ''}
      ${contratacion.notas ? `<p class="tarjeta-contratacion__notas">“${escaparHtml(contratacion.notas)}”</p>` : ''}
      ${contratacion.motivoCancelacion ? `
        <p class="tarjeta-contratacion__motivo"><strong>${contratacion.canceladaPor === miId ? t('contrataciones.cancelasteTu') : t('contrataciones.canceloOtra', { nombre: escaparHtml(otraPersona.nombre) })}</strong> ${escaparHtml(contratacion.motivoCancelacion)}</p>` : ''}
      <div class="tarjeta-contratacion__acciones">${crearHtmlBotonesAcciones(contratacion, miId)}</div>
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
    const contratacion = contrataciones.find((una) => una.id === boton.dataset.id);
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
    try {
      await cambiarEstadoContratacion(contratacion.id, ESTADO_POR_ACCION[accion]);
    } catch (error) {
      ponerBotonCargando(boton, false);
      mostrarAviso(t(error.code === ERRORES_DE_HORARIO.CANGURO_OCUPADA ? 'contrataciones.yaTienesOtra' : 'error.conexion'), 'error');
      return;
    }
    mostrarAviso(t(`contrataciones.hecho.${accion}`), 'exito');
    alCambiar();
  });
}
