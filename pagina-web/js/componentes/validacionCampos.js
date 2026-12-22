/* =========================================================
   VALIDACIÓN DE CAMPOS (en rojo)
   Marca en rojo el campo que está mal, con el motivo debajo,
   para que se vea de un vistazo qué falta o qué hay que corregir.
   ========================================================= */

import { mostrarAviso } from './aviso.js';
import { t } from '../idiomas/idiomas.js';

function obtenerContenedorCampo(entrada) {
  return entrada.closest('.campo') ?? entrada.parentElement;
}

/** Pone el campo en rojo y escribe el motivo debajo */
export function marcarCampoConError(entrada, mensaje) {
  const campo = obtenerContenedorCampo(entrada);
  campo.classList.add('campo--error');
  entrada.setAttribute('aria-invalid', 'true');

  let mensajeError = campo.querySelector('.campo__mensaje-error');
  if (!mensajeError) {
    mensajeError = document.createElement('span');
    mensajeError.className = 'campo__mensaje-error';
    mensajeError.id = `${entrada.id}Error`;
    campo.append(mensajeError);
  }
  mensajeError.textContent = mensaje;
  entrada.setAttribute('aria-describedby', mensajeError.id);
}

/** Quita el rojo de un campo */
export function limpiarErrorCampo(entrada) {
  const campo = obtenerContenedorCampo(entrada);
  campo.classList.remove('campo--error');
  campo.querySelector('.campo__mensaje-error')?.remove();
  entrada.removeAttribute('aria-invalid');
  entrada.removeAttribute('aria-describedby');
}

/** Quita el rojo de todos los campos de un formulario y el mensaje general */
export function limpiarErroresFormulario(formulario) {
  formulario.querySelectorAll('[aria-invalid="true"]').forEach(limpiarErrorCampo);
  formulario.querySelectorAll('.fila-tarifa--error').forEach((fila) => fila.classList.remove('fila-tarifa--error'));
  const mensajeGeneral = formulario.querySelector('#mensajeErrorFormulario');
  if (mensajeGeneral) {
    mensajeGeneral.hidden = true;
  }
}

/** Lleva la vista (y el cursor) al primer campo en rojo */
export function enfocarPrimerError(formulario) {
  const primerError = formulario.querySelector('[aria-invalid="true"]');
  if (primerError) {
    primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    primerError.focus({ preventScroll: true });
  }
}

/**
 * Comprueba un campo:
 * - al salir de él (si ya tiene algo escrito)
 * - mientras se escribe, pero solo si ya estaba en rojo (para quitar el rojo en cuanto se corrige)
 * validar(valor) devuelve el texto del error, o null si está bien.
 */
export function validarCampoEnVivo(entrada, validar) {
  const comprobar = () => {
    const error = validar(entrada.value);
    if (error) {
      marcarCampoConError(entrada, error);
    } else {
      limpiarErrorCampo(entrada);
    }
  };
  entrada.addEventListener('blur', () => {
    if (entrada.value.trim() !== '') comprobar();
  });
  entrada.addEventListener('input', () => {
    if (entrada.getAttribute('aria-invalid') === 'true') comprobar();
  });
}

/** Marca en rojo el campo del error; si no es de ningún campo, sale un aviso */
export function mostrarErrorDeCuenta(formulario, error, campos) {
  const campo = campos[error.campo];
  const texto = t(error.claveTraduccion ?? 'error.conexion');
  if (campo) {
    marcarCampoConError(campo, texto);
    enfocarPrimerError(formulario);
  } else {
    mostrarAviso(texto, 'error');
  }
}
