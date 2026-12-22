/* =========================================================
   CONEXIÓN CON GOOGLE ("Continuar con Google")
   Se usa la librería oficial de Google (Google Identity Services):
   la ventana de Google se abre desde la propia web, así que pone
   "cangur-menorca.vercel.app" y no la dirección de Supabase.
   Google devuelve un "token" y Supabase lo usa para entrar
   (ver iniciarSesionConTokenDeGoogle en sesion.js).

   El ID de cliente es PÚBLICO (va en la web). El secreto de
   Google solo está guardado en Supabase.
   Si cambias el cliente en Google Cloud, cambia también esto.
   ========================================================= */

export const ID_CLIENTE_GOOGLE = '616684926420-kam9ksr11pt58jbn6e7p1gi2h63a9ht3.apps.googleusercontent.com';

const DIRECCION_LIBRERIA_GOOGLE = 'https://accounts.google.com/gsi/client';
const ESPERA_MAXIMA_MS = 8000;

let promesaLibreria = null;

/** Carga la librería de Google una sola vez. Devuelve window.google.accounts.id o null si no carga */
export function cargarLibreriaGoogle() {
  if (!promesaLibreria) {
    promesaLibreria = new Promise((resolver) => {
      const script = document.createElement('script');
      script.src = DIRECCION_LIBRERIA_GOOGLE;
      script.async = true;
      const plazo = setTimeout(() => resolver(null), ESPERA_MAXIMA_MS);
      script.onload = () => { clearTimeout(plazo); resolver(window.google?.accounts?.id ?? null); };
      script.onerror = () => { clearTimeout(plazo); resolver(null); };
      document.head.append(script);
    }).then((libreria) => {
      if (!libreria) promesaLibreria = null; // que se pueda reintentar más tarde
      return libreria;
    });
  }
  return promesaLibreria;
}

/**
 * Número de un solo uso (nonce): Google lo mete cifrado en el token y Supabase
 * comprueba que coincide, para que nadie pueda reutilizar un token robado.
 * Devuelve { nonce, nonceCifrado }: el cifrado va a Google, el normal a Supabase.
 */
export async function crearNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const nonce = btoa(String.fromCharCode(...bytes));
  const resumen = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce));
  const nonceCifrado = [...new Uint8Array(resumen)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return { nonce, nonceCifrado };
}
