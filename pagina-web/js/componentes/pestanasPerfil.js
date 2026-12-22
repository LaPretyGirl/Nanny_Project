/* =========================================================
   PESTAÑAS DEL PERFIL DE UNA CANGURO: Perfil | Reseñas (3)
   Así las reseñas están a un toque, sin bajar hasta el final.
   También se abren tocando las estrellas de la cabecera
   (cualquier elemento con data-ver-resenas).
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

export function crearHtmlPestanasPerfil({ htmlPerfil, htmlResenas, totalResenas }) {
  const pestana = (id, texto, elegida) => `
    <button type="button" role="tab" class="pestanas__boton" id="pestana-${id}" data-pestana="${id}"
            aria-controls="panel-${id}" aria-selected="${elegida}">${texto}</button>`;
  return `
    <div class="pestanas" id="pestanasPerfil">
      <div class="pestanas__lista" role="tablist">
        ${pestana('perfil', t('nav.perfil'), true)}
        ${pestana('resenas', `⭐ ${t('resenas.titulo')} (${totalResenas})`, false)}
      </div>
      <div class="pestanas__panel" role="tabpanel" id="panel-perfil" aria-labelledby="pestana-perfil">${htmlPerfil}</div>
      <div class="pestanas__panel" role="tabpanel" id="panel-resenas" aria-labelledby="pestana-resenas" hidden>${htmlResenas}</div>
    </div>`;
}

export function activarPestanasPerfil(contenedor) {
  const pestanas = contenedor.querySelector('#pestanasPerfil');
  const abrir = (id) => pestanas.querySelectorAll('[data-pestana]').forEach((boton) => {
    const elegida = boton.dataset.pestana === id;
    boton.setAttribute('aria-selected', String(elegida));
    pestanas.querySelector(`#panel-${boton.dataset.pestana}`).hidden = !elegida;
  });

  pestanas.querySelector('.pestanas__lista').addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-pestana]');
    if (boton) abrir(boton.dataset.pestana);
  });
  contenedor.querySelector('[data-ver-resenas]')?.addEventListener('click', () => {
    abrir('resenas');
    pestanas.scrollIntoView({ behavior: 'smooth' });
  });
}
