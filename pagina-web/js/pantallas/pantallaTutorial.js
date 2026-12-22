/* =========================================================
   PANTALLA: TUTORIAL (#/tutorial)
   Para quien no se maneja bien con la tecnología: un paso por
   pantalla, letra grande, frases cortas y un dibujo de los
   botones de verdad. Hay uno para familias y otro para canguros.

   #/tutorial              → el de tu cuenta (sin sesión, pregunta)
   #/tutorial/cliente/3    → paso 3 del de familias
   Cada paso tiene su dirección: así el botón "atrás" del móvil
   vuelve al paso anterior en vez de salir.

   Los textos: tutorial.<paso>.titulo y .texto (una línea por frase).
   ========================================================= */

import { hayCuentaConectada, obtenerUsuarioActual } from '../datos/sesion.js';
import { ROLES } from '../datos/constantes.js';
import { marcarTutorialVisto } from '../componentes/tarjetaTutorial.js';
import { ICONOS } from '../componentes/iconos.js';
import { t } from '../idiomas/idiomas.js';

/* ---------- Dibujos: imitan los botones de verdad, pero no se pueden pulsar ---------- */

const boton = (texto, tipo = 'secundario') => `<span class="boton boton--${tipo} boton--pequeno">${texto}</span>`;
const fila = (...piezas) => `<div class="dibujo-tutorial__fila">${piezas.join('')}</div>`;

const DIBUJOS = {
  barra: () => '<span class="dibujo-tutorial__emoji">👇</span>',
  busca: () => fila(boton(t('busqueda.todaMenorca')), boton(t('busqueda.filtros'), 'suave')),
  ficha: () => fila('<span class="dibujo-tutorial__emoji">👩</span>', '<span class="dibujo-tutorial__emoji">❤️</span>')
    + fila(boton(`📅 ${t('detalle.contratar')}`, 'principal'), boton(t('detalle.enviarMensaje'))),
  chat: () => `<div class="mensaje mensaje--recibido">${t('tutorial.ejemplo.hola')}</div><div class="mensaje mensaje--enviado">${t('tutorial.ejemplo.respuesta')}</div>`,
  pide: () => fila(boton(`📅 ${t('contratar.dia')}`), boton(`🕗 ${t('contratar.desde')}`), boton(`🕚 ${t('contratar.hasta')}`))
    + boton(t('contratar.enviar'), 'principal'),
  reservas: () => fila('<span class="dibujo-tutorial__emoji">📅</span>', `<span class="etiqueta etiqueta--aguamarina">${t('contrataciones.estado.aceptada')}</span>`),
  resena: () => `<span class="dibujo-tutorial__emoji">⭐⭐⭐⭐⭐</span>${boton(t('contrataciones.dejarResena'), 'principal')}`,
  perfil: () => `<span class="dibujo-tutorial__emoji">🧸</span>${boton(`✏️ ${t('ajustes.editarPerfil')}`)}`,
  certificado: () => `<span class="etiqueta etiqueta--aguamarina">✅ ${t('certificado.insignia')}</span>${boton(t('certificado.subir'))}`,
  peticiones: () => '<span class="dibujo-tutorial__emoji">📅</span>'
    + fila(boton(t('contrataciones.aceptar'), 'principal'), boton(t('contrataciones.rechazar'))),
  seguridad: () => `${boton(`🛡️ ${t('seguridad.titulo')}`)}${fila(boton(t('seguridad.denunciar')), boton(t('seguridad.bloquear')))}`,
};

/** [paso, pestaña de la barra que se señala ('' = ninguna, 'todas' = las cinco)] */
const PASOS = {
  [ROLES.CLIENTE]: [
    ['barra', 'todas'], ['busca', 'busqueda'], ['ficha', 'busqueda'], ['chat', 'chats'],
    ['pide', 'busqueda'], ['reservas', 'reservas'], ['resena', 'reservas'], ['seguridad', ''],
  ],
  [ROLES.CANGURO]: [
    ['barra', 'todas'], ['perfil', 'ajustes'], ['certificado', 'perfil'],
    ['peticiones', 'reservas'], ['chat', 'chats'], ['seguridad', ''],
  ],
};

const PESTANAS = [['perfil', 'nav.perfil'], ['chats', 'nav.chats'], ['busqueda', 'nav.buscar'], ['reservas', 'nav.reservas'], ['ajustes', 'nav.ajustes']];
const ICONO_PESTANA = { perfil: ICONOS.perfil, chats: ICONOS.chat, busqueda: ICONOS.busqueda, reservas: ICONOS.reservas, ajustes: ICONOS.ajustes };

function crearHtmlDibujo(paso, pestana) {
  const barra = pestana && `
    <div class="dibujo-tutorial__barra">
      ${PESTANAS.map(([id, clave]) => `
        <span class="${pestana === id || pestana === 'todas' ? 'dibujo-tutorial__pestana--activa' : ''}">${ICONO_PESTANA[id]}<b>${t(clave)}</b></span>`).join('')}
    </div>`;
  return `<div class="dibujo-tutorial" aria-hidden="true"><div class="dibujo-tutorial__piezas">${DIBUJOS[paso]()}</div>${barra}</div>`;
}

/** Los nombres de los botones salen de sus textos de verdad: si cambian, el tutorial también */
function obtenerNombresDeBotones() {
  const limpiar = (clave) => t(clave).replace(/^[^\p{L}]+/u, '');
  return {
    perfil: t('nav.perfil'), chats: t('nav.chats'), buscar: t('nav.buscar'), ajustes: t('nav.ajustes'),
    filtros: t('busqueda.filtros'), pedir: t('detalle.contratar'), mensaje: limpiar('detalle.enviarMensaje'),
    enviar: t('contratar.enviar'), reservas: t('nav.reservas'), resena: t('contrataciones.dejarResena'),
    editar: t('ajustes.editarPerfil'), subir: t('certificado.subir'), aceptar: t('contrataciones.aceptar'),
    rechazar: t('contrataciones.rechazar'), seguridad: t('seguridad.titulo'),
    denunciar: t('seguridad.denunciar'), bloquear: t('seguridad.bloquear'),
  };
}

function pintarEleccion(contenedor) {
  contenedor.innerHTML = `
    <section class="pantalla pantalla-tutorial">
      <header class="cabecera-pantalla">
        <a href="#/bienvenida" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t('tutorial.titulo')}</h1>
      </header>
      <a href="#/tutorial/${ROLES.CLIENTE}" id="tutorialFamilia" class="tarjeta pantalla-tutorial__rol"><span aria-hidden="true">👨‍👩‍👧</span>${t('registro.rolCliente.titulo')}</a>
      <a href="#/tutorial/${ROLES.CANGURO}" id="tutorialCanguro" class="tarjeta pantalla-tutorial__rol"><span aria-hidden="true">🧸</span>${t('registro.rolCanguro.titulo')}</a>
    </section>`;
}

export function pintarPantallaTutorial(contenedor, rolElegido, numeroElegido = '1') {
  const usuario = hayCuentaConectada() ? obtenerUsuarioActual() : null;
  const rol = rolElegido ?? usuario?.rol;
  if (!rol) {
    pintarEleccion(contenedor);
    return;
  }

  const pasos = PASOS[rol];
  const numero = Math.min(Math.max(Number(numeroElegido), 1), pasos.length);
  const [paso, pestana] = pasos[numero - 1];
  const esUltimo = numero === pasos.length;
  const rutaFinal = usuario ? (rol === ROLES.CLIENTE ? 'busqueda' : 'perfil') : `registro/${rol}`;
  const rutaSalir = usuario ? 'ajustes' : 'bienvenida';

  contenedor.innerHTML = `
    <section class="pantalla pantalla-tutorial">
      <header class="pantalla-tutorial__cabecera">
        <strong>${t('tutorial.paso', { numero, total: pasos.length })}</strong>
        <a href="#/${rutaSalir}" id="botonSalirTutorial">${t('tutorial.salir')}</a>
      </header>
      <progress class="pantalla-tutorial__progreso" value="${numero}" max="${pasos.length}" aria-hidden="true"></progress>

      <h1 tabindex="-1">${t(`tutorial.${paso}.titulo`)}</h1>
      ${crearHtmlDibujo(paso, pestana)}
      <ol class="pantalla-tutorial__frases">
        ${t(`tutorial.${paso}.texto`, obtenerNombresDeBotones()).split('\n').map((frase) => `<li>${frase}</li>`).join('')}
      </ol>

      <div class="pantalla-tutorial__botones">
        ${numero > 1 ? `<a href="#/tutorial/${rol}/${numero - 1}" id="botonAtrasTutorial" class="boton boton--secundario">← ${t('tutorial.atras')}</a>` : ''}
        <a href="#/${esUltimo ? rutaFinal : `tutorial/${rol}/${numero + 1}`}" id="botonSiguienteTutorial" class="boton boton--principal">
          ${esUltimo ? t('tutorial.acabar') : `${t('tutorial.siguiente')} →`}
        </a>
      </div>
    </section>`;

  // Los lectores de pantalla empiezan a leer por el título de cada paso
  contenedor.querySelector('h1').focus({ preventScroll: true });
  if (usuario && esUltimo) {
    marcarTutorialVisto(usuario.id);
  }
}
