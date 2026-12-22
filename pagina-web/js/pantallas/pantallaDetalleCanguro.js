/* =========================================================
   PANTALLA: PERFIL DE UNA CANGURO
   Se abre al pulsar una tarjeta en la búsqueda.
   Desde aquí una familia puede:
   - contratarla (pedirle un día y unas horas)
   - enviarle un mensaje
   - dejar una reseña, SOLO si ya la ha contratado y el servicio ha terminado
   - denunciarla o bloquearla
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { obtenerResenaDeAutor, guardarResena } from '../datos/resenas.js';
import { obtenerOCrearChatEntre } from '../datos/chats.js';
import { puedeResenar } from '../datos/contrataciones.js';
import { hayBloqueoEntre } from '../datos/bloqueos.js';
import { ROLES } from '../datos/constantes.js';
import { obtenerMotivoNoPuedeContratar } from './pantallaContratar.js';
import { crearHtmlBotonFavorito, activarBotonesFavorito } from '../componentes/botonFavorito.js';
import { crearHtmlAccionesSeguridad, activarAccionesSeguridad } from '../componentes/accionesSeguridad.js';
import { crearHtmlCabeceraPerfil, crearHtmlFichaCanguro } from '../componentes/fichaPerfil.js';
import { crearHtmlSeccionResenas } from '../componentes/listaResenas.js';
import { crearHtmlSelectorEstrellas } from '../componentes/estrellas.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

/** Por qué todavía no puede dejar reseña (en vez del formulario) */
function crearHtmlSinPermisoParaResenar(usuarioActual) {
  const clave = usuarioActual.rol === ROLES.CLIENTE ? 'detalle.resenaSoloTrasContratar' : 'detalle.resenaSoloFamilias';
  return `<p class="tarjeta aviso-resena">🔒 ${t(clave)}</p>`;
}

function crearHtmlFormularioResena(resenaExistente) {
  return `
    <form id="formularioResena" class="tarjeta formulario" novalidate>
      <h2 class="titulo-seccion">${t(resenaExistente ? 'detalle.tuResena' : 'detalle.dejaResena')}</h2>
      ${crearHtmlSelectorEstrellas('puntuacion', resenaExistente?.puntuacion ?? 0)}
      <textarea id="campoTextoResena" name="texto" class="campo__entrada" maxlength="800"
        placeholder="${t('detalle.resenaPlaceholder')}">${escaparHtml(resenaExistente?.texto ?? '')}</textarea>
      <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
      <button type="submit" id="botonPublicarResena" class="boton boton--principal">
        ${t(resenaExistente ? 'detalle.actualizarResena' : 'detalle.publicarResena')}
      </button>
    </form>`;
}

export function pintarPantallaDetalleCanguro(contenedor, canguroId) {
  const usuarioActual = obtenerUsuarioActual();
  const canguro = obtenerUsuarioPorId(canguroId);

  if (!canguro || canguro.rol !== ROLES.CANGURO) {
    mostrarAviso(t('detalle.perfilNoExiste'), 'error');
    navegarA('busqueda');
    return;
  }

  const esMiPerfil = canguro.id === usuarioActual.id;
  const hayBloqueo = hayBloqueoEntre(usuarioActual.id, canguro.id);
  const resenaExistente = obtenerResenaDeAutor(canguro.id, usuarioActual.id);
  const puedeEscribirResena = !esMiPerfil && puedeResenar(usuarioActual.id, canguro.id);
  // Contratar: solo familias, y no con perfiles de ejemplo ni con bloqueo
  const motivoNoPuedeContratar = obtenerMotivoNoPuedeContratar(usuarioActual, canguro);
  const mostrarBotonContratar = usuarioActual.rol === ROLES.CLIENTE;

  let htmlResena = '';
  if (!esMiPerfil && !hayBloqueo) {
    htmlResena = puedeEscribirResena ? crearHtmlFormularioResena(resenaExistente) : crearHtmlSinPermisoParaResenar(usuarioActual);
  }

  let htmlAcciones = '';
  if (hayBloqueo) {
    htmlAcciones = `<p class="tarjeta aviso-resena">🚫 ${t('seguridad.hayBloqueo')}</p>`;
  } else if (!esMiPerfil) {
    htmlAcciones = `
      <div class="acciones-perfil">
        ${mostrarBotonContratar ? `
          <a href="#/contratar/${encodeURIComponent(canguro.id)}" id="botonContratar"
             class="boton boton--principal ${motivoNoPuedeContratar ? 'boton--desactivado' : ''}"
             ${motivoNoPuedeContratar ? 'aria-disabled="true"' : ''}>📅 ${t('detalle.contratar')}</a>` : ''}
        <button type="button" id="botonEnviarMensajeCanguro" class="boton ${mostrarBotonContratar ? 'boton--secundario' : 'boton--principal'}">${t('detalle.enviarMensaje')}</button>
        <a href="#seccionResenas" id="botonVerResenas" class="boton boton--secundario">${t('detalle.verResenas')}</a>
      </div>
      ${mostrarBotonContratar && motivoNoPuedeContratar ? `<p class="texto-suave acciones-perfil__nota">${t(motivoNoPuedeContratar)}</p>` : ''}`;
  }

  contenedor.innerHTML = `
    <section class="pantalla pantalla-detalle-canguro">
      <header class="cabecera-pantalla">
        <a href="#/busqueda" id="botonVolverBusqueda" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        ${esMiPerfil ? '' : crearHtmlBotonFavorito(canguro.id, 'boton-favorito--cabecera')}
      </header>

      ${crearHtmlCabeceraPerfil(canguro)}

      ${htmlAcciones}

      ${crearHtmlFichaCanguro(canguro)}
      ${crearHtmlSeccionResenas(canguro.id)}
      ${htmlResena}
      ${esMiPerfil || canguro.esEjemplo ? '' : crearHtmlAccionesSeguridad(canguro)}
    </section>`;

  if (esMiPerfil) {
    return;
  }
  activarAccionesSeguridad(contenedor, { miId: usuarioActual.id, otraPersona: canguro, rutaAlTerminar: 'busqueda' });
  if (hayBloqueo) {
    return;
  }

  activarBotonesFavorito(contenedor.querySelector('.cabecera-pantalla'));

  // --- Contratar desactivado: no navega ---
  contenedor.querySelector('#botonContratar[aria-disabled="true"]')?.addEventListener('click', (evento) => {
    evento.preventDefault();
    mostrarAviso(t(motivoNoPuedeContratar), 'info');
  });

  // --- Enviar mensaje: abre (o crea) el chat con esta canguro ---
  const botonEnviarMensaje = contenedor.querySelector('#botonEnviarMensajeCanguro');
  botonEnviarMensaje.addEventListener('click', async () => {
    ponerBotonCargando(botonEnviarMensaje, true);
    try {
      const chat = await obtenerOCrearChatEntre(usuarioActual.id, canguro.id);
      navegarA(`chats/${chat.id}`);
    } catch {
      ponerBotonCargando(botonEnviarMensaje, false);
      mostrarAviso(t('error.conexion'), 'error');
    }
  });

  // --- "Reseñas" baja hasta la sección sin cambiar la ruta ---
  contenedor.querySelector('#botonVerResenas').addEventListener('click', (evento) => {
    evento.preventDefault();
    contenedor.querySelector('#seccionResenas').scrollIntoView({ behavior: 'smooth' });
  });

  // --- Publicar reseña (solo existe el formulario si ya la ha contratado) ---
  const formularioResena = contenedor.querySelector('#formularioResena');
  formularioResena?.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formularioResena);
    const puntuacion = Number(datos.get('puntuacion'));
    const mensajeError = formularioResena.querySelector('#mensajeErrorFormulario');

    if (!puntuacion) {
      mensajeError.textContent = t('detalle.elegirEstrellas');
      mensajeError.hidden = false;
      return;
    }
    const botonPublicar = formularioResena.querySelector('#botonPublicarResena');
    ponerBotonCargando(botonPublicar, true);
    try {
      await guardarResena({ canguroId: canguro.id, autorId: usuarioActual.id, puntuacion, texto: datos.get('texto') ?? '' });
    } catch {
      ponerBotonCargando(botonPublicar, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('detalle.graciasResena'), 'exito');
    pintarPantallaDetalleCanguro(contenedor, canguroId);
    contenedor.querySelector('#seccionResenas').scrollIntoView({ behavior: 'smooth' });
  });
}
