/* =========================================================
   TRABAJADOR SIN CONEXIÓN (service worker)
   Hace que Cangur se pueda instalar como app y que se abra
   aunque no haya internet (con la última versión guardada).

   - Solo guarda archivos de la propia web (html, css, js, iconos).
   - NUNCA guarda nada de Supabase ni de Google (datos, fotos,
     sesiones): eso va siempre directo a internet.
   - Primero intenta internet (así siempre ves la versión nueva);
     si no hay conexión, usa la copia guardada.

   Va en la raíz de pagina-web para que funcione en toda la web.
   Si cambias la lista de ARCHIVOS_BASICOS, sube VERSION_COPIA.
   ========================================================= */

const VERSION_COPIA = 'cangur-v1';

const ARCHIVOS_BASICOS = [
  '/',
  '/index.html',
  '/css/principal.css',
  '/js/app.js',
  '/manifest.webmanifest',
  '/img/iconos/icono-192.png',
  '/img/iconos/favicon-64.png',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSION_COPIA).then((copia) => copia.addAll(ARCHIVOS_BASICOS)).then(() => self.skipWaiting()),
  );
});

// Borra las copias de versiones anteriores
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(nombres.filter((nombre) => nombre !== VERSION_COPIA).map((nombre) => caches.delete(nombre))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  const direccion = new URL(peticion.url);
  // Solo lo nuestro y solo lecturas; lo demás (Supabase, Google, fuentes) pasa sin tocar
  if (peticion.method !== 'GET' || direccion.origin !== self.location.origin) {
    return;
  }

  evento.respondWith(
    fetch(peticion)
      .then((respuesta) => {
        if (respuesta.ok) {
          const copiaRespuesta = respuesta.clone();
          caches.open(VERSION_COPIA).then((copia) => copia.put(peticion, copiaRespuesta));
        }
        return respuesta;
      })
      .catch(async () => {
        const guardada = await caches.match(peticion, { ignoreSearch: true });
        // Sin internet y sin copia de esa página: se abre la app (index.html)
        return guardada ?? (peticion.mode === 'navigate' ? caches.match('/index.html') : Response.error());
      }),
  );
});
