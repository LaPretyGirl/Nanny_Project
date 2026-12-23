/* =========================================================
   TARJETA DE NOTIFICACIONES
   - En Ajustes: siempre, para activarlas o quitarlas.
   - En Reservas (soloInvitar): solo si se pueden activar y la
     persona no ha dicho "ahora no".
   ========================================================= */

import {
  obtenerEstadoNotificaciones, activarNotificaciones, desactivarNotificaciones,
} from '../datos/notificaciones.js';
import { leerDato, guardarDato } from '../datos/almacenamiento.js';
import { mostrarAviso } from './aviso.js';
import { ponerBotonCargando } from './botonCargando.js';
import { t } from '../idiomas/idiomas.js';

const CLAVE_AHORA_NO = 'notificacionesAhoraNo';

/** Hueco donde se pinta (el estado tarda un momento en saberse) */
export const crearHtmlTarjetaNotificaciones = () => '<section id="tarjetaNotificaciones" class="tarjeta tarjeta-notificaciones" hidden></section>';

export async function activarTarjetaNotificaciones(contenedor, { soloInvitar = false } = {}) {
  const tarjeta = contenedor.querySelector('#tarjetaNotificaciones');
  const estado = await obtenerEstadoNotificaciones();
  const mostrar = soloInvitar
    ? ['desactivadas', 'instalar'].includes(estado) && !leerDato(CLAVE_AHORA_NO, false)
    : estado !== 'noDisponibles';
  tarjeta.hidden = !mostrar;
  if (!mostrar) return;

  const boton = {
    desactivadas: `<button type="button" id="botonActivarNotificaciones" class="boton boton--principal boton--pequeno">${t('notificaciones.activar')}</button>`,
    activadas: `<button type="button" id="botonQuitarNotificaciones" class="boton boton--secundario boton--pequeno">${t('notificaciones.quitar')}</button>`,
  }[estado] ?? '';
  tarjeta.innerHTML = `
    <strong>${estado === 'activadas' ? '🔔' : '🔕'} ${t(estado === 'activadas' ? 'notificaciones.activadas' : 'notificaciones.titulo')}</strong>
    <p>${t(`notificaciones.${estado}Texto`)}</p>
    <div class="tarjeta-tutorial__botones">
      ${boton}
      ${soloInvitar ? `<button type="button" id="botonAhoraNo" class="boton boton--secundario boton--pequeno">${t('notificaciones.ahoraNo')}</button>` : ''}
    </div>`;

  const repintar = () => activarTarjetaNotificaciones(contenedor, { soloInvitar });
  const alPulsar = (selector, accion) => tarjeta.querySelector(selector)?.addEventListener('click', async ({ currentTarget }) => {
    ponerBotonCargando(currentTarget, true);
    try {
      await accion();
    } catch {
      mostrarAviso(t('error.conexion'), 'error');
    }
    repintar();
  });
  alPulsar('#botonActivarNotificaciones', activarNotificaciones);
  alPulsar('#botonQuitarNotificaciones', desactivarNotificaciones);
  tarjeta.querySelector('#botonAhoraNo')?.addEventListener('click', () => {
    guardarDato(CLAVE_AHORA_NO, true);
    tarjeta.hidden = true;
  });
}
