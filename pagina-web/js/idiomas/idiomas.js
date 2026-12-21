/* =========================================================
   IDIOMAS DE LA APP
   - t('clave') devuelve el texto en el idioma elegido.
   - Si una clave no está traducida en ese idioma, sale en castellano.
   - Los textos están en /idiomas/traducciones/<idioma>.js

   Para añadir un idioma: crea su archivo en /traducciones
   (copiando es.js) y añádelo a IDIOMAS_APP.
   ========================================================= */

import { leerDato, guardarDato, CLAVES } from '../datos/almacenamiento.js';
import es from './traducciones/es.js';
import ca from './traducciones/ca.js';
import en from './traducciones/en.js';
import fr from './traducciones/fr.js';
import it from './traducciones/it.js';
import de from './traducciones/de.js';

/* locale: formato de fechas, números y precios en ese idioma */
export const IDIOMAS_APP = [
  { id: 'es', nombre: 'Castellano', locale: 'es-ES', traducciones: es },
  { id: 'ca', nombre: 'Català', locale: 'ca-ES', traducciones: ca },
  { id: 'en', nombre: 'English', locale: 'en-GB', traducciones: en },
  { id: 'fr', nombre: 'Français', locale: 'fr-FR', traducciones: fr },
  { id: 'it', nombre: 'Italiano', locale: 'it-IT', traducciones: it },
  { id: 'de', nombre: 'Deutsch', locale: 'de-DE', traducciones: de },
];

const IDIOMA_POR_DEFECTO = 'es';

/** Evento que se lanza al cambiar de idioma (el router lo escucha y repinta la pantalla) */
export const EVENTO_CAMBIO_IDIOMA = 'cambioIdioma';

function existeIdioma(idiomaId) {
  return IDIOMAS_APP.some((idioma) => idioma.id === idiomaId);
}

/**
 * Idioma elegido por la persona. Si todavía no ha elegido,
 * se usa el del navegador (útil para turistas) o castellano.
 */
export function obtenerIdiomaActual() {
  const idiomaGuardado = leerDato(CLAVES.IDIOMA, null);
  if (existeIdioma(idiomaGuardado)) {
    return idiomaGuardado;
  }
  const idiomaNavegador = (navigator.language ?? '').slice(0, 2).toLowerCase();
  return existeIdioma(idiomaNavegador) ? idiomaNavegador : IDIOMA_POR_DEFECTO;
}

export function cambiarIdioma(idiomaId) {
  if (!existeIdioma(idiomaId)) {
    return;
  }
  guardarDato(CLAVES.IDIOMA, idiomaId);
  aplicarIdiomaAlDocumento();
  window.dispatchEvent(new Event(EVENTO_CAMBIO_IDIOMA));
}

function obtenerDatosIdiomaActual() {
  return IDIOMAS_APP.find((idioma) => idioma.id === obtenerIdiomaActual());
}

/** 'es-ES', 'en-GB'… para toLocaleString / toLocaleDateString */
export function obtenerLocaleActual() {
  return obtenerDatosIdiomaActual().locale;
}

/** Pone <html lang="..."> y el título de la pestaña según el idioma */
export function aplicarIdiomaAlDocumento() {
  document.documentElement.lang = obtenerIdiomaActual();
  document.title = `Cangur · ${t('app.lema')}`;
}

/** Elige la clave ".uno" o ".varios" según la cantidad: contarConPlural(3, 'plural.resenas') → "3 reseñas" */
export function contarConPlural(cantidad, claveBase) {
  return t(`${claveBase}.${cantidad === 1 ? 'uno' : 'varios'}`, { numero: cantidad });
}

/**
 * Traduce una clave. Las {variables} se sustituyen:
 * t('registro.cuenta.bienvenida', { nombre: 'Marta' }) → "¡Hola, Marta! …"
 * OJO: el resultado no se escapa; si una variable la ha escrito
 * una persona y va dentro de HTML, escápala antes con escaparHtml.
 */
export function t(clave, variables = {}) {
  const texto = obtenerDatosIdiomaActual().traducciones[clave] ?? es[clave] ?? clave;
  return texto.replace(/\{(\w+)\}/g, (marcador, nombre) => String(variables[nombre] ?? marcador));
}
