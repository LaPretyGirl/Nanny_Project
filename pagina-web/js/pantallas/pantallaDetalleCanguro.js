/* =========================================================
   PANTALLA: PERFIL DE UNA CANGURO
   Se abre al pulsar una tarjeta en la búsqueda.
   Desde aquí se puede enviar un mensaje y dejar una reseña.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { obtenerResenaDeAutor, guardarResena } from '../datos/resenas.js';
import { obtenerOCrearChatEntre } from '../datos/chats.js';
import { ROLES } from '../datos/constantes.js';
import { crearHtmlCabeceraPerfil, crearHtmlFichaCanguro } from '../componentes/fichaPerfil.js';
import { crearHtmlSeccionResenas } from '../componentes/listaResenas.js';
import { crearHtmlSelectorEstrellas } from '../componentes/estrellas.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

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
  const resenaExistente = obtenerResenaDeAutor(canguro.id, usuarioActual.id);

  contenedor.innerHTML = `
    <section class="pantalla pantalla-detalle-canguro">
      <header class="cabecera-pantalla">
        <a href="#/busqueda" id="botonVolverBusqueda" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
      </header>

      ${crearHtmlCabeceraPerfil(canguro)}

      ${esMiPerfil ? '' : `
        <div class="acciones-perfil">
          <button type="button" id="botonEnviarMensajeCanguro" class="boton boton--principal">${t('detalle.enviarMensaje')}</button>
          <a href="#seccionResenas" id="botonVerResenas" class="boton boton--secundario">${t('detalle.verResenas')}</a>
        </div>`}

      ${crearHtmlFichaCanguro(canguro)}
      ${crearHtmlSeccionResenas(canguro.id)}
      ${esMiPerfil ? '' : crearHtmlFormularioResena(resenaExistente)}
    </section>`;

  if (esMiPerfil) {
    return;
  }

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

  // --- Publicar reseña ---
  const formularioResena = contenedor.querySelector('#formularioResena');
  formularioResena.addEventListener('submit', async (evento) => {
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
