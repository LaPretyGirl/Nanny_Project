/* =========================================================
   TUTORIAL GUIADO (#/tutorial)
   Va pasando por las pantallas DE VERDAD: ilumina la parte
   importante y la explica con una frase. Se avanza con "Siguiente".
   Mientras dura no se puede tocar nada más, así nadie se pierde ni
   envía nada sin querer.

   Para añadir un paso: ponlo en PASOS con su pantalla y su selector,
   y su texto en las traducciones (guia.<paso>).
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { obtenerCanguros } from '../datos/usuarios.js';
import { obtenerEstadoNotificaciones } from '../datos/notificaciones.js';
import { ROLES } from '../datos/constantes.js';
import { obtenerMotivoNoPuedeContratar } from '../pantallas/pantallaContratar.js';
import { tieneCertificadoVerificado } from './insigniaCertificado.js';
import { marcarTutorialVisto } from './tarjetaTutorial.js';
import { t } from '../idiomas/idiomas.js';

const ESPERA_MAXIMA_MS = 6000; // si la parte a iluminar no aparece, se salta el paso
const MARGEN = 8;

/** [paso, pantalla, qué se ilumina]. ID es una canguro; "dias" solo sale si hay alguna a la que se pueda pedir */
const PASOS_COMUNES = [
  ['chats', 'chats', '#botonChat'],
  ['avisos', 'ajustes', '#tarjetaNotificaciones'],
  ['letra', 'ajustes', '#selectorAspecto'],
  ['repetir', 'ajustes', '#botonAjustesTutorial'],
];
const PASOS = {
  [ROLES.CLIENTE]: [
    ['pueblo', 'busqueda', '#filtrajeLocalizacion'],
    ['filtros', 'busqueda', '#botonFiltraje'],
    ['tarjeta', 'busqueda', '.tarjeta-canguro-envoltorio'],
    ['insignia', 'canguro/ID', '.cabecera-perfil .insignia-certificado'],
    ['pedir', 'canguro/ID', '.acciones-perfil'],
    ['resenas', 'canguro/ID', '.pestanas__lista'],
    ['dias', 'contratar/ID', '#calendarioDias'],
    ['reservas', 'contrataciones', '#apartadosReservas'],
    ...PASOS_COMUNES,
  ],
  [ROLES.CANGURO]: [
    ['miPerfil', 'perfil', '.cabecera-perfil'],
    ['editar', 'ajustes', '#botonAjustesEditarPerfil'],
    ['certificado', 'ajustes', '#tarjetaCertificado'],
    ['peticiones', 'contrataciones', '#apartadosReservas'],
    ...PASOS_COMUNES,
  ],
};

async function prepararPasos(usuario) {
  const canguros = obtenerCanguros().filter((una) => una.id !== usuario.id);
  const sePuedePedir = (una) => !obtenerMotivoNoPuedeContratar(usuario, una);
  // Mejor una a la que se pueda pedir y que tenga la insignia, para enseñarlo todo
  const canguro = canguros.find((una) => sePuedePedir(una) && tieneCertificadoVerificado(una))
    ?? canguros.find(sePuedePedir) ?? canguros[0];
  const hayNotificaciones = await obtenerEstadoNotificaciones() !== 'noDisponibles';
  return PASOS[usuario.rol]
    .filter(([paso]) => (paso !== 'avisos' || hayNotificaciones) && (paso !== 'dias' || (canguro && sePuedePedir(canguro))))
    .filter(([, pantalla]) => canguro || !pantalla.includes('ID'))
    .map(([paso, pantalla, selector]) => ({
      paso,
      pantalla: pantalla.replace('ID', canguro?.id),
      // La insignia es de lo más importante: se explica aunque esa canguro no la tenga
      selector: paso === 'insignia' && !tieneCertificadoVerificado(canguro) ? '.cabecera-perfil' : selector,
    }));
}

/** La parte a iluminar, si ya está pintada y se ve */
function buscarVisible(selector) {
  const elemento = document.querySelector(selector);
  return elemento && elemento.getClientRects().length > 0 ? elemento : null;
}

function esperarVisible(selector, sigueActivo) {
  return new Promise((resolver) => {
    const limite = Date.now() + ESPERA_MAXIMA_MS;
    const mirar = () => {
      const elemento = buscarVisible(selector);
      if (elemento || !sigueActivo() || Date.now() > limite) resolver(elemento);
      else setTimeout(mirar, 80);
    };
    mirar();
  });
}

export async function empezarTutorial() {
  const usuario = obtenerUsuarioActual();
  const pasos = await prepararPasos(usuario);
  let indice = 0;
  let direccion = 1;
  let turno = 0; // para ignorar un paso que se quedó cargando
  let rutaEsperada = null;

  const capa = document.createElement('div');
  capa.className = 'guia';
  capa.innerHTML = `
    <div class="guia__foco" aria-hidden="true"></div>
    <div class="guia__globo" role="dialog" aria-modal="true" aria-labelledby="textoGuia">
      <div class="guia__cabecera"><span id="pasoGuia"></span><button type="button" id="botonSalirGuia">${t('tutorial.salir')} ✕</button></div>
      <p id="textoGuia" aria-live="polite"></p>
      <div class="guia__botones">
        <button type="button" id="botonAtrasGuia" class="boton boton--secundario">← ${t('tutorial.atras')}</button>
        <button type="button" id="botonSiguienteGuia" class="boton boton--principal"></button>
      </div>
    </div>`;
  document.body.append(capa);
  const foco = capa.querySelector('.guia__foco');
  const globo = capa.querySelector('.guia__globo');
  const buscar = (id) => capa.querySelector(id);

  /** Pone la luz encima de la parte y el globo debajo (o encima, si no cabe) */
  const colocar = () => {
    const elemento = pasos[indice] && buscarVisible(pasos[indice].selector);
    if (!elemento || capa.classList.contains('guia--cargando')) return;
    const caja = elemento.getBoundingClientRect();
    const arriba = Math.max(caja.top - MARGEN, 4);
    const abajo = Math.min(caja.bottom + MARGEN, window.innerHeight - 4);
    Object.assign(foco.style, {
      top: `${arriba}px`, height: `${Math.max(abajo - arriba, 0)}px`, left: `${Math.max(caja.left - MARGEN, 4)}px`,
      width: `${Math.min(caja.right + MARGEN, window.innerWidth - 4) - Math.max(caja.left - MARGEN, 4)}px`,
    });
    const altura = globo.offsetHeight;
    const cabeDebajo = abajo + altura + 20 < window.innerHeight;
    const cabeEncima = arriba - altura - 12 > 0;
    globo.style.top = `${cabeDebajo ? abajo + 12 : cabeEncima ? arriba - altura - 12 : window.innerHeight - altura - 12}px`;
  };
  // La pantalla se puede volver a pintar (llega un mensaje) o girar: se recoloca solo
  const recolocar = setInterval(colocar, 250);

  const terminar = (rutaFinal) => {
    turno += 1;
    clearInterval(recolocar);
    window.removeEventListener('hashchange', alCambiarRuta);
    document.removeEventListener('keydown', alPulsarTecla);
    capa.remove();
    marcarTutorialVisto(usuario.id);
    if (rutaFinal) window.location.replace(`#/${rutaFinal}`);
  };
  // Con el botón "atrás" del móvil se sale del tutorial
  function alCambiarRuta() {
    if (window.location.hash !== rutaEsperada) terminar();
  }
  function alPulsarTecla(evento) {
    if (evento.key === 'Escape') terminar();
  }

  const mostrar = async () => {
    turno += 1;
    const esteTurno = turno;
    const sigueActivo = () => esteTurno === turno;
    const { paso, pantalla, selector } = pasos[indice];
    capa.classList.add('guia--cargando');
    rutaEsperada = `#/${pantalla}`;
    if (window.location.hash !== rutaEsperada) {
      document.getElementById('contenidoPantalla').replaceChildren(); // que no ilumine algo de la pantalla anterior
      window.location.replace(rutaEsperada);
    }
    const elemento = await esperarVisible(selector, sigueActivo);
    if (!sigueActivo()) return;
    if (!elemento) {
      pasos.splice(indice, 1);
      if (direccion < 0) indice -= 1;
      indice = Math.max(indice, 0);
      if (indice >= pasos.length) terminar('perfil');
      else mostrar();
      return;
    }
    // Deja sitio debajo para el globo (los botones de la barra están fijos)
    if (!elemento.closest('.barra-navegacion')) {
      window.scrollTo(0, window.scrollY + elemento.getBoundingClientRect().top - 90);
    }
    const esUltimo = indice === pasos.length - 1;
    buscar('#pasoGuia').textContent = t('tutorial.paso', { numero: indice + 1, total: pasos.length });
    buscar('#textoGuia').textContent = t(`guia.${paso}`);
    buscar('#botonAtrasGuia').hidden = indice === 0;
    buscar('#botonSiguienteGuia').textContent = esUltimo ? t('tutorial.acabar') : `${t('tutorial.siguiente')} →`;
    capa.classList.remove('guia--cargando');
    colocar();
    buscar('#botonSiguienteGuia').focus({ preventScroll: true });
  };

  const mover = (cuanto) => {
    if (capa.classList.contains('guia--cargando')) return;
    direccion = cuanto;
    indice += cuanto;
    if (indice >= pasos.length) terminar(usuario.rol === ROLES.CLIENTE ? 'busqueda' : 'perfil');
    else mostrar();
  };
  buscar('#botonSiguienteGuia').addEventListener('click', () => mover(1));
  buscar('#botonAtrasGuia').addEventListener('click', () => mover(-1));
  buscar('#botonSalirGuia').addEventListener('click', () => terminar());
  window.addEventListener('hashchange', alCambiarRuta);
  document.addEventListener('keydown', alPulsarTecla);
  mostrar();
}
