/* =========================================================
   MANTENER PULSADO
   Para borrar un mensaje o un chat sin tener una papelera siempre
   a la vista. Funciona así:
   - móvil:     dejar el dedo encima medio segundo
   - ordenador: clic derecho (o mantener el clic)
   - teclado:   tecla Supr con el elemento enfocado

   Los elementos necesitan la clase "mantener-pulsado" (en
   css/pantallas/chats.css), que evita el menú propio del móvil.
   ========================================================= */

const DURACION_MS = 500;
const MOVIMIENTO_MAXIMO = 10; // si el dedo se mueve más, está bajando por la lista

/** accion(elemento): qué hacer con el elemento de "selector" que se ha mantenido pulsado */
export function activarPulsacionLarga(contenedor, selector, accion) {
  let espera = null;
  let elemento = null;
  let inicio = null;
  let yaLanzada = false;

  const soltar = () => {
    clearTimeout(espera);
    elemento?.classList.remove('mantener-pulsado--activo');
    elemento = null;
  };
  const lanzar = (objetivo) => {
    soltar();
    yaLanzada = true;
    navigator.vibrate?.(30);
    accion(objetivo);
  };

  contenedor.addEventListener('pointerdown', (evento) => {
    yaLanzada = false;
    const objetivo = evento.target.closest(selector);
    if (!objetivo || evento.button !== 0) return;
    elemento = objetivo;
    inicio = { x: evento.clientX, y: evento.clientY };
    objetivo.classList.add('mantener-pulsado--activo');
    espera = setTimeout(() => lanzar(objetivo), DURACION_MS);
  });
  contenedor.addEventListener('pointermove', (evento) => {
    if (elemento && Math.hypot(evento.clientX - inicio.x, evento.clientY - inicio.y) > MOVIMIENTO_MAXIMO) soltar();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((tipo) => contenedor.addEventListener(tipo, soltar));

  // Clic derecho en el ordenador; en Android también llega al mantener pulsado
  contenedor.addEventListener('contextmenu', (evento) => {
    const objetivo = evento.target.closest(selector);
    if (!objetivo) return;
    evento.preventDefault();
    if (!yaLanzada) lanzar(objetivo);
  });
  // Al levantar el dedo no se abre el chat
  contenedor.addEventListener('click', (evento) => {
    if (yaLanzada && evento.target.closest(selector)) {
      evento.preventDefault();
      yaLanzada = false;
    }
  }, true);
  contenedor.addEventListener('dragstart', (evento) => { if (evento.target.closest(selector)) evento.preventDefault(); });
  contenedor.addEventListener('keydown', (evento) => {
    const objetivo = evento.target.closest(selector);
    if (objetivo && evento.key === 'Delete') accion(objetivo);
  });
}
