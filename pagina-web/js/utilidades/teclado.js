/* =========================================================
   TECLADO DEL MÓVIL
   - Mientras se escribe en el móvil, esconde la barra de abajo
     (pone <html data-escribiendo>; el CSS está en barraNavegacion.css)
   - En los campos de número no deja escribir negativos
   ========================================================= */

const esPantallaTactil = () => window.matchMedia('(pointer: coarse)').matches;
const TIPOS_SIN_TECLADO = ['checkbox', 'radio', 'button', 'submit', 'file', 'date', 'time', 'range'];
const ALTURA_MINIMA_TECLADO = 120;

function abreTeclado(elemento) {
  return elemento?.matches?.('textarea, input') && !TIPOS_SIN_TECLADO.includes(elemento.type);
}

export function prepararTeclado() {
  const raiz = document.documentElement;
  const vista = window.visualViewport;
  let tecladoVisto = false;
  let espera = null;

  const esconderBarra = () => {
    clearTimeout(espera);
    raiz.dataset.escribiendo = 'si';
  };
  const ensenarBarra = () => {
    tecladoVisto = false;
    delete raiz.dataset.escribiendo;
  };

  document.addEventListener('focusin', ({ target }) => {
    if (esPantallaTactil() && abreTeclado(target)) esconderBarra();
  });
  // Un instante después: si no, la barra aparece justo al pulsar un botón y lo mueve de sitio
  document.addEventListener('focusout', () => {
    clearTimeout(espera);
    espera = setTimeout(() => { if (!abreTeclado(document.activeElement)) ensenarBarra(); }, 200);
  });
  // En Android se puede cerrar el teclado sin salir del campo: la barra vuelve
  let alturaMaxima = vista?.height ?? 0;
  let ancho = window.innerWidth;
  vista?.addEventListener('resize', () => {
    if (window.innerWidth !== ancho) { // se ha girado el móvil
      ancho = window.innerWidth;
      alturaMaxima = 0;
    }
    alturaMaxima = Math.max(alturaMaxima, vista.height);
    const hayTeclado = alturaMaxima - vista.height > ALTURA_MINIMA_TECLADO;
    if (hayTeclado && abreTeclado(document.activeElement)) {
      tecladoVisto = true;
      if (esPantallaTactil()) esconderBarra();
    } else if (!hayTeclado && tecladoVisto) {
      ensenarBarra();
    }
  });

  // Números: ni "-", ni "+", ni "e"; y si se pega un negativo, se quita
  document.addEventListener('beforeinput', (evento) => {
    if (evento.target.type === 'number' && /[-+eE]/.test(evento.data ?? '')) evento.preventDefault();
  });
  document.addEventListener('input', ({ target }) => {
    if (target.type === 'number' && Number(target.value) < 0) target.value = '';
  }, true);
}
