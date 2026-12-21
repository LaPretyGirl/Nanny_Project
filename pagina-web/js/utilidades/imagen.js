/* =========================================================
   UTILIDADES DE IMAGEN
   ========================================================= */

import { t } from '../idiomas/idiomas.js';

/**
 * Lee una foto elegida por la persona y la reduce de tamaño
 * (para que no ocupe demasiado al guardarla).
 * Devuelve una promesa con la imagen en formato "data URL".
 */
export function redimensionarFoto(archivo, ladoMaximo = 320) {
  return new Promise((resolver, rechazar) => {
    if (!archivo || !archivo.type.startsWith('image/')) {
      rechazar(new Error(t('error.imagenNoValida')));
      return;
    }

    const lector = new FileReader();
    lector.onerror = () => rechazar(new Error(t('error.imagenNoLeida')));
    lector.onload = () => {
      const imagen = new Image();
      imagen.onerror = () => rechazar(new Error(t('error.imagenNoLeida')));
      imagen.onload = () => {
        const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height));
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(imagen.width * escala);
        lienzo.height = Math.round(imagen.height * escala);
        lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
        resolver(lienzo.toDataURL('image/jpeg', 0.82));
      };
      imagen.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}
