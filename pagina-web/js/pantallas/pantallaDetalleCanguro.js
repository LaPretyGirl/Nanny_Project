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
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';

function crearHtmlFormularioResena(resenaExistente) {
  return `
    <form id="formularioResena" class="tarjeta formulario" novalidate>
      <h2 class="titulo-seccion">${resenaExistente ? 'Tu reseña' : '¿Te ha cuidado a los niños? Deja tu reseña'}</h2>
      ${crearHtmlSelectorEstrellas('puntuacion', resenaExistente?.puntuacion ?? 0)}
      <textarea id="campoTextoResena" name="texto" class="campo__entrada" maxlength="800"
        placeholder="Cuenta tu experiencia: ¿fue puntual? ¿les dio la cena? ¿la recomendarías?">${escaparHtml(resenaExistente?.texto ?? '')}</textarea>
      <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
      <button type="submit" id="botonPublicarResena" class="boton boton--principal">
        ${resenaExistente ? 'Actualizar mi reseña' : 'Publicar reseña'}
      </button>
    </form>`;
}

export function pintarPantallaDetalleCanguro(contenedor, canguroId) {
  const usuarioActual = obtenerUsuarioActual();
  const canguro = obtenerUsuarioPorId(canguroId);

  if (!canguro || canguro.rol !== ROLES.CANGURO) {
    mostrarAviso('Este perfil ya no existe.', 'error');
    navegarA('busqueda');
    return;
  }

  const esMiPerfil = canguro.id === usuarioActual.id;
  const resenaExistente = obtenerResenaDeAutor(canguro.id, usuarioActual.id);

  contenedor.innerHTML = `
    <section class="pantalla pantalla-detalle-canguro">
      <header class="cabecera-pantalla">
        <a href="#/busqueda" id="botonVolverBusqueda" class="boton-volver" aria-label="Volver a la búsqueda">←</a>
      </header>

      ${crearHtmlCabeceraPerfil(canguro)}

      ${esMiPerfil ? '' : `
        <div class="acciones-perfil">
          <button type="button" id="botonEnviarMensajeCanguro" class="boton boton--principal">💬 Enviar mensaje</button>
          <a href="#seccionResenas" id="botonVerResenas" class="boton boton--secundario">⭐ Reseñas</a>
        </div>`}

      ${crearHtmlFichaCanguro(canguro)}
      ${crearHtmlSeccionResenas(canguro.id)}
      ${esMiPerfil ? '' : crearHtmlFormularioResena(resenaExistente)}
    </section>`;

  if (esMiPerfil) {
    return;
  }

  // --- Enviar mensaje: abre (o crea) el chat con esta canguro ---
  contenedor.querySelector('#botonEnviarMensajeCanguro').addEventListener('click', () => {
    const chat = obtenerOCrearChatEntre(usuarioActual.id, canguro.id);
    navegarA(`chats/${chat.id}`);
  });

  // --- "Reseñas" baja hasta la sección sin cambiar la ruta ---
  contenedor.querySelector('#botonVerResenas').addEventListener('click', (evento) => {
    evento.preventDefault();
    contenedor.querySelector('#seccionResenas').scrollIntoView({ behavior: 'smooth' });
  });

  // --- Publicar reseña ---
  const formularioResena = contenedor.querySelector('#formularioResena');
  formularioResena.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = new FormData(formularioResena);
    const puntuacion = Number(datos.get('puntuacion'));
    const mensajeError = formularioResena.querySelector('#mensajeErrorFormulario');

    if (!puntuacion) {
      mensajeError.textContent = 'Elige de 1 a 5 estrellas.';
      mensajeError.hidden = false;
      return;
    }
    guardarResena({ canguroId: canguro.id, autorId: usuarioActual.id, puntuacion, texto: datos.get('texto') ?? '' });
    mostrarAviso('¡Gracias por tu reseña!', 'exito');
    pintarPantallaDetalleCanguro(contenedor, canguroId);
    contenedor.querySelector('#seccionResenas').scrollIntoView({ behavior: 'smooth' });
  });
}
