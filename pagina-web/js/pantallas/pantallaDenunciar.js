/* =========================================================
   PANTALLA: DENUNCIAR
   #/denunciar/ID → contar por qué una persona no es de fiar.
   La denuncia llega a quien administra Cangur (panel de
   Supabase); la persona denunciada no se entera.
   Al final se puede bloquear a la vez.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerUsuarioPorId } from '../datos/usuarios.js';
import { enviarDenuncia } from '../datos/denuncias.js';
import { bloquearUsuario, hayBloqueoEntre } from '../datos/bloqueos.js';
import { MOTIVOS_DENUNCIA } from '../datos/constantes.js';
import { crearHtmlGrupoChips } from '../componentes/grupoChips.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { marcarCampoConError, limpiarErroresFormulario, enfocarPrimerError } from '../componentes/validacionCampos.js';
import { escaparHtml } from '../utilidades/texto.js';
import { navegarA, volverAtras } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

export function pintarPantallaDenunciar(contenedor, usuarioId) {
  const usuarioActual = obtenerUsuarioActual();
  const denunciado = obtenerUsuarioPorId(usuarioId);
  if (!denunciado || denunciado.id === usuarioActual.id) {
    navegarA('perfil');
    return;
  }
  const yaBloqueado = hayBloqueoEntre(usuarioActual.id, denunciado.id);

  contenedor.innerHTML = `
    <section class="pantalla pantalla-denunciar">
      <header class="cabecera-pantalla">
        <button type="button" id="botonVolverDenuncia" class="boton-volver" aria-label="${t('comun.volver')}">←</button>
        <h1>${t('denuncia.titulo', { nombre: escaparHtml(denunciado.nombre) })}</h1>
      </header>
      <p class="texto-suave">${t('denuncia.explicacion')}</p>
      <p class="aviso-urgencia">🚨 ${t('denuncia.urgencia')}</p>

      <form id="formularioDenuncia" class="formulario" novalidate>
        <fieldset class="formulario__grupo">
          <div class="campo">
            <span class="campo__etiqueta">${t('denuncia.motivo')}</span>
            ${crearHtmlGrupoChips({ nombre: 'motivo', lista: MOTIVOS_DENUNCIA, tipo: 'radio', idContenedor: 'grupoMotivoDenuncia' })}
          </div>
          <label class="campo">
            <span class="campo__etiqueta">${t('denuncia.detalle')}</span>
            <textarea class="campo__entrada" name="detalle" id="campoDetalleDenuncia" maxlength="2000"
                      placeholder="${t('denuncia.detalleEjemplo')}"></textarea>
          </label>
          ${yaBloqueado ? '' : `
            <label class="casilla-condiciones__fila">
              <input type="checkbox" name="bloquearTambien" id="campoBloquearTambien" checked>
              <span>${t('denuncia.bloquearTambien', { nombre: escaparHtml(denunciado.nombre) })}</span>
            </label>`}
        </fieldset>
        <button type="submit" id="botonEnviarDenuncia" class="boton boton--peligro boton--ancho">🚩 ${t('denuncia.enviar')}</button>
      </form>
    </section>`;

  contenedor.querySelector('#botonVolverDenuncia').addEventListener('click', () => volverAtras('perfil'));

  const formulario = contenedor.querySelector('#formularioDenuncia');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limpiarErroresFormulario(formulario);
    const datos = new FormData(formulario);
    const motivo = datos.get('motivo');
    if (!motivo) {
      marcarCampoConError(formulario.querySelector('input[name="motivo"]'), t('denuncia.error.motivo'));
      enfocarPrimerError(formulario);
      return;
    }

    const boton = formulario.querySelector('#botonEnviarDenuncia');
    ponerBotonCargando(boton, true);
    try {
      await enviarDenuncia({
        denuncianteId: usuarioActual.id, denunciadoId: denunciado.id, motivo, detalle: datos.get('detalle') ?? '',
      });
      if (datos.get('bloquearTambien')) {
        await bloquearUsuario(usuarioActual.id, denunciado.id);
      }
    } catch {
      ponerBotonCargando(boton, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }
    mostrarAviso(t('denuncia.enviada'), 'exito');
    if (datos.get('bloquearTambien')) {
      navegarA('perfil'); // ya no se puede volver a su perfil ni a su chat
    } else {
      volverAtras('perfil');
    }
  });
}
