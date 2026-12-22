/* =========================================================
   PANTALLA: DEJAR UNA RESEÑA
   #/resena/ID → la reseña de UN servicio terminado (ID de la
   contratación). Es opcional, y hay una por servicio: si la
   canguro ha venido 3 veces, se pueden dejar 3.
   Se abre desde la pestaña Reservas; después se puede cambiar.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { obtenerContratacionPorId, sePuedeResenar } from '../datos/contrataciones.js';
import { obtenerResenaDeServicio, guardarResena } from '../datos/resenas.js';
import { crearHtmlAvatar } from '../componentes/avatar.js';
import { crearHtmlSelectorEstrellas } from '../componentes/estrellas.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { escaparHtml, formatearDiaSemana } from '../utilidades/texto.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaResena(contenedor, contratacionId) {
  const usuarioActual = obtenerUsuarioActual();
  const contratacion = obtenerContratacionPorId(contratacionId);
  const canguro = contratacion && obtenerUsuarioPorId(contratacion.canguroId);
  if (!canguro || !sePuedeResenar(contratacion, usuarioActual.id)) {
    navegarA('contrataciones/hechas');
    return;
  }
  const resena = obtenerResenaDeServicio(contratacion.id);

  contenedor.innerHTML = `
    <section class="pantalla pantalla-resena">
      <header class="cabecera-pantalla">
        <a href="#/contrataciones/hechas" id="botonVolverReservas" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t(resena ? 'detalle.tuResena' : 'contrataciones.dejarResena')}</h1>
      </header>

      <div class="tarjeta contratar__canguro">
        ${crearHtmlAvatar(canguro, 'mediano')}
        <div>
          <strong>${escaparHtml(canguro.nombre)}</strong>
          <p class="texto-suave">📅 ${escaparHtml(formatearDiaSemana(contratacion.fecha))} · ${escaparHtml(contratacion.horaInicio)}–${escaparHtml(contratacion.horaFin)}</p>
        </div>
      </div>

      <form id="formularioResena" class="tarjeta formulario" novalidate>
        ${crearHtmlSelectorEstrellas('puntuacion', resena?.puntuacion ?? 0)}
        <textarea id="campoTextoResena" name="texto" class="campo__entrada" maxlength="800" aria-label="${t('detalle.tuResena')}"
          placeholder="${t('detalle.resenaPlaceholder')}">${escaparHtml(resena?.texto ?? '')}</textarea>
        <p id="mensajeErrorFormulario" class="formulario__error" hidden></p>
        <button type="submit" id="botonPublicarResena" class="boton boton--principal">
          ${t(resena ? 'detalle.actualizarResena' : 'detalle.publicarResena')}
        </button>
      </form>
    </section>`;

  const formulario = contenedor.querySelector('#formularioResena');
  formulario.addEventListener('change', () => { formulario.querySelector('#mensajeErrorFormulario').hidden = true; });
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const puntuacion = Number(datos.get('puntuacion'));
    if (!puntuacion) {
      const mensajeError = formulario.querySelector('#mensajeErrorFormulario');
      mensajeError.textContent = t('detalle.elegirEstrellas');
      mensajeError.hidden = false;
      return;
    }
    const boton = formulario.querySelector('#botonPublicarResena');
    ponerBotonCargando(boton, true);
    try {
      await guardarResena({
        contratacionId: contratacion.id, canguroId: canguro.id, autorId: usuarioActual.id, puntuacion, texto: datos.get('texto') ?? '',
      });
    } catch {
      ponerBotonCargando(boton, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('detalle.graciasResena'), 'exito');
    navegarA('contrataciones/hechas');
  });
}
