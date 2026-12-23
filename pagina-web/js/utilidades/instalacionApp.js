/* =========================================================
   INSTALAR COMO APP
   - Registra el trabajador sin conexión (trabajadorSinConexion.js)
   - Guarda el aviso de "instalar" que da Chrome/Android/Edge para
     poder lanzarlo con nuestro botón
   - En iPhone/iPad no hay aviso: se explica cómo hacerlo a mano
   ========================================================= */

let avisoDeInstalacion = null;

export const EVENTO_INSTALACION = 'cangurInstalacion';

export function prepararInstalacionApp() {
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/trabajadorSinConexion.js').catch(() => {});
    // Se ha tocado una notificación con la app abierta
    navigator.serviceWorker.addEventListener('message', ({ data }) => {
      if (typeof data?.abrirRuta === 'string') window.location.hash = `#/${data.abrirRuta}`;
    });
  }
  window.addEventListener('beforeinstallprompt', (evento) => {
    evento.preventDefault(); // lo enseñamos nosotros con el botón
    avisoDeInstalacion = evento;
    window.dispatchEvent(new Event(EVENTO_INSTALACION));
  });
  window.addEventListener('appinstalled', () => {
    avisoDeInstalacion = null;
    window.dispatchEvent(new Event(EVENTO_INSTALACION));
  });
}

/** ¿Ya se está usando como app instalada? */
export function estaInstalada() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

export function esIphoneOIpad() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** 'instalada' | 'boton' (se puede instalar con un toque) | 'iphone' (pasos a mano) | 'navegador' (menú del navegador) */
export function obtenerFormaDeInstalar() {
  if (estaInstalada()) return 'instalada';
  if (avisoDeInstalacion) return 'boton';
  if (esIphoneOIpad()) return 'iphone';
  return 'navegador';
}

/** Abre el aviso del navegador. Devuelve true si la persona la ha instalado */
export async function instalarApp() {
  if (!avisoDeInstalacion) return false;
  avisoDeInstalacion.prompt();
  const { outcome } = await avisoDeInstalacion.userChoice;
  avisoDeInstalacion = null;
  window.dispatchEvent(new Event(EVENTO_INSTALACION));
  return outcome === 'accepted';
}
