# Página web de Cangur

Web hecha con **HTML, CSS y JavaScript**, sin frameworks: se puede leer y editar todo directamente.
La única librería es la de **Supabase** (la base de datos), guardada en `js/librerias/`.

## Cómo abrirla

Usa módulos de JavaScript, así que **no funciona con doble clic en `index.html`**:
hay que abrirla desde un pequeño servidor local. Cualquiera de estas opciones vale:

- **VS Code**: extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*.
- **Terminal** (dentro de `pagina-web/`):

  ```bash
  python3 -m http.server 8000
  ```

  y abre <http://localhost:8000>.

> Las cuentas, perfiles, reseñas y chats se guardan en **Supabase** (ver `../supabase/README.md`):
> son los mismos datos desde cualquier móvil u ordenador. En el navegador solo se guarda el idioma elegido.
> Para probar el chat entre dos personas: abre la web en dos navegadores (o uno en modo incógnito)
> con dos cuentas distintas. Los mensajes llegan en directo.

## Estructura

```
pagina-web/
├── index.html                 Página única: aquí se pintan todas las pantallas
├── manifest.webmanifest       Nombre, colores e iconos para instalarla como app
├── trabajadorSinConexion.js   Service worker: instalarla, abrirla sin internet y enseñar las notificaciones
├── api/enviar-notificacion.js Función de Vercel que envía las notificaciones (la llama Supabase)
├── api/verificar-certificado.js  Comprueba solo los certificados (reglas en _comprobarCertificado.js)
├── package.json               Solo para esas funciones; la web no necesita instalar nada
├── css/
│   ├── principal.css          Importa todos los demás CSS (es el único que carga index.html)
│   ├── variables.css          🎨 COLORES, tamaños, sombras → cambia aquí el aspecto de toda la web
│   ├── temaOscuro.css         🌙 Los mismos colores para el tema oscuro, y el tamaño de letra
│   ├── base.css               Reset, fondo y estilos comunes de pantalla
│   ├── componentes/           Un archivo por pieza reutilizable (botones, chips, tarjetas…)
│   └── pantallas/             Un archivo por pantalla (registro, perfil, chats, búsqueda, ajustes)
├── js/
│   ├── app.js                 Punto de entrada: recupera la sesión y arranca el router
│   ├── router.js              Qué pantalla se ve según la URL (#/perfil, #/chats…)
│   ├── datos/                 Leer y guardar datos en Supabase
│   │   ├── conexionSupabase.js  Dirección y clave PÚBLICA de Supabase
│   │   ├── conexionGoogle.js  ID de cliente PÚBLICO de Google y carga del botón oficial
│   │   ├── cargaDatos.js      Descarga perfiles, reseñas, chats, reservas y bloqueos antes de pintar cada pantalla
│   │   ├── sesion.js          Crear cuenta (email o Google), iniciar/cerrar sesión, eliminar cuenta
│   │   ├── usuarios.js        Perfiles (tabla perfiles)
│   │   ├── fotos.js           Subir la foto de perfil (Storage)
│   │   ├── resenas.js         Reseñas (tabla resenas)
│   │   ├── chats.js           Chats y mensajes, con mensajes en directo
│   │   ├── contrataciones.js  Pedir canguro, aceptar/rechazar/cancelar; ¿puede reseñar?
│   │   ├── bloqueos.js        Bloquear y desbloquear personas
│   │   ├── favoritos.js       Canguros guardadas con el corazón ❤️
│   │   ├── avisosEnDirecto.js Escucha mensajes y peticiones nuevas (lanza EVENTO_NOVEDADES)
│   │   ├── notificaciones.js  Activar y quitar las notificaciones en este móvil
│   │   ├── denuncias.js       Enviar una denuncia (se revisan en el panel de Supabase)
│   │   ├── administracion.js  Revisar certificados (solo cuentas de la tabla administradores)
│   │   ├── certificados.js    Subir el certificado de delitos sexuales (carpeta privada)
│   │   ├── constantes.js      Pueblos, idiomas, disponibilidad… → añade opciones aquí
│   │   └── almacenamiento.js  Preferencias de este navegador (idioma y rol elegido al ir a Google)
│   ├── idiomas/
│   │   ├── idiomas.js         t('clave') → texto en el idioma elegido; lista de idiomas
│   │   ├── textosLegales.js   ⚖️ Privacidad y condiciones (es, ca, en) + datos de la responsable a rellenar
│   │   └── traducciones/      Un archivo por idioma: es, ca, en, fr, it, de
│   ├── logica/
│   │   ├── avisos.js            Cuántos avisos hay (numeritos de la barra)
│   │   ├── busquedaCanguros.js  Filtros y orden de la búsqueda (recomendados, puntuación…)
│   │   └── validacionCuenta.js  Comprobar email y contraseña
│   ├── componentes/           Piezas de HTML reutilizables (barra, avatar, estrellas, formulario…)
│   ├── pantallas/             Una pantalla por archivo: pintarPantallaX(contenedor)
│   ├── librerias/supabase.js  Librería oficial de Supabase en un solo archivo (no se edita)
│   └── utilidades/            Funciones pequeñas (texto, imágenes, navegación, instalar como app)
└── img/iconos/                Iconos del osito (app instalada y pestaña)
```

## Pantallas y rutas

| Ruta                 | Archivo                                | Qué es                                  |
|----------------------|----------------------------------------|-----------------------------------------|
| `#/bienvenida`       | `pantallas/pantallaBienvenida.js`      | Portada corta: crear cuenta o entrar     |
| `#/registro`         | `pantallas/pantallaRegistro.js`        | Elegir rol (canguro / familia)          |
| `#/registro/canguro` | `pantallas/pantallaRegistro.js`        | Crear cuenta: solo email y contraseña   |
| `#/registro/cliente` | `pantallas/pantallaRegistro.js`        | Crear cuenta: solo email y contraseña   |
| `#/iniciar-sesion`   | `pantallas/pantallaInicioSesion.js`    | Entrar con email y contraseña           |
| `#/recuperar`        | `pantallas/pantallaRecuperar.js`       | Contraseña olvidada: código por email y contraseña nueva |
| `#/perfil`           | `pantallas/pantallaPerfil.js`          | 1ª pestaña: tu perfil                   |
| `#/perfil/editar`    | `pantallas/pantallaEditarPerfil.js`    | Editar tu perfil (todo junto)           |
| `#/completar-perfil/2` | `pantallas/pantallaCompletarPerfil.js` | Paso 2: tu información (solo el nombre es obligatorio) |
| `#/completar-perfil/3` | `pantallas/pantallaCompletarPerfil.js` | Paso 3: más información (todo opcional) |
| `#/chats`            | `pantallas/pantallaChats.js`           | 2ª pestaña: lista de chats              |
| `#/chats/ID`         | `pantallas/pantallaConversacion.js`    | Un chat abierto                         |
| `#/busqueda`         | `pantallas/pantallaBusqueda.js`        | 3ª pestaña: buscar y filtrar canguros   |
| `#/canguro/ID`       | `pantallas/pantallaDetalleCanguro.js`  | Perfil de una canguro + reseñas         |
| `#/ajustes`          | `pantallas/pantallaAjustes.js`         | 5ª pestaña: ajustes, personas bloqueadas, textos legales |
| `#/contratar/ID`     | `pantallas/pantallaContratar.js`       | Una familia pide canguro: día, horas, niños, notas |
| `#/contrataciones`   | `pantallas/pantallaContrataciones.js`  | 4ª pestaña: en espera, aceptadas y hechas |
| `#/resena/ID`        | `pantallas/pantallaResena.js`          | Reseña de un servicio terminado (ID de la contratación) |
| `#/denunciar/ID`     | `pantallas/pantallaDenunciar.js`       | Denunciar a alguien (y bloquearla a la vez) |
| `#/revisar-certificados` | `pantallas/pantallaRevisarCertificados.js` | Aceptar o rechazar certificados (solo administradoras) |
| `#/elegir-rol`       | `pantallas/pantallaElegirRol.js`       | Cuentas nuevas de Google: ¿canguro o familia? |
| `#/tutorial`         | `componentes/tutorialGuiado.js`        | Tutorial que va pasando por las pantallas de verdad |
| `#/privacidad`       | `pantallas/pantallaLegal.js`           | Política de privacidad (con y sin sesión) |
| `#/condiciones`      | `pantallas/pantallaLegal.js`           | Condiciones de uso (con y sin sesión)   |

## Contratar, reseñas y seguridad

- **Contratar**: en el perfil de una canguro, la familia pulsa **📅 Pedir canguro**. La canguro la ve en
  **Reservas** (4ª pestaña) y la acepta o rechaza. Cualquiera de las dos puede cancelar antes del servicio.
- **Precio aproximado**: suma el precio por hora de cada niño según su edad y lo multiplica por las horas
  (`logica/precioEstimado.js`). Si la canguro no tiene precio para alguna edad, se avisa y no se calcula.
- **Cancelar una reserva aceptada**: las dos pueden, pero hay que escribir el motivo; se manda solo por el chat.
- **Borrar**: mantener pulsado un mensaje tuyo (se borra para las dos personas) o un chat de la lista (se quita
  solo de la tuya). En el ordenador, clic derecho. Ver `utilidades/pulsacionLarga.js`.
- **Preguntas de "¿seguro?"**: usa `componentes/dialogo.js`, nunca `confirm()`: en algunos móviles no sale.
- **Sin dinero en la app**: Cangur no cobra ni gestiona pagos. El precio se acuerda fuera (se avisa en pantalla).
- **Reseñas**: solo puede dejarlas la familia que ha contratado a esa canguro por la app, y cuando el
  servicio ya ha terminado. Lo comprueba la web y también Supabase (no se puede saltar).
  Hay **una por servicio**, siempre opcional: si la canguro ha venido 3 veces, se pueden dejar 3 (`#/resena/ID`).
- **Varios días**: en el calendario se tocan los días (o "de lunes a viernes que viene"), con las
  mismas horas o distintas cada día (`componentes/horasPorDia.js`); se guarda una contratación por
  día con la misma `fecha_creacion`, y la canguro los ve en una sola tarjeta para aceptarlos todos o día a día.
- **Horarios**: una familia no puede pedir dos veces a la misma canguro a la vez, y una canguro no puede tener dos
  reservas aceptadas a la vez. Pedir a dos canguros distintas a la misma hora sí se puede.
- **Certificado de delitos sexuales**: la canguro lo sube desde Mi perfil; cuando se revisa, sale la insignia
  **✅ Certificado** en su tarjeta y su perfil, y se puede filtrar "solo verificadas" en la búsqueda.
  Al subir el PDF original se **verifica solo** (firma digital del Ministerio, fecha, texto y nombre). Si no se puede,
  se revisa en **Ajustes → Revisar certificados** (solo administradoras). El archivo se borra al decidir. Vale 1 año:
  se recuerda a los 6 meses y al año caduca. Verificado, la tarjeta solo está en Ajustes.
- **Denunciar y bloquear**: desplegable **🛡️ Seguridad** en el perfil de una canguro y en cada chat.
  Con un bloqueo, ninguna de las dos puede escribir ni contratar a la otra, y dejan de verse.
- **Solo mayores de 18** y hay que aceptar las condiciones al crear la cuenta (con email o con Google).

## Avisos, favoritos e instalar como app

- **Numeritos de la barra**: Chats → mensajes sin leer. Reservas → peticiones por contestar (canguro) o
  respuestas nuevas (familia). Se actualizan en directo y también salen en el título de la pestaña.
- **Notificaciones en el móvil** (Ajustes o Reservas → Activar avisos): llegan con la app cerrada. Avisan de mensajes
  (sin enseñar el texto), peticiones, respuestas, cancelaciones y certificados; a quien administra, también de
  denuncias. En iPhone hace falta tener la app instalada. Ver `../supabase/README.md` → Notificaciones.
- **Favoritos**: corazón en cada tarjeta y en el perfil; el botón **❤️ Favoritas** de la búsqueda enseña solo
  las guardadas. Son privados.
- **Instalar como app**: tarjeta en la portada y en Ajustes, con botón o con los pasos según el móvil.
  Sin internet se abre la app, pero los datos (chats, perfiles…) necesitan conexión.
  La copia guardada solo tiene archivos de la web, nunca datos de las personas.

## Tutorial y aspecto

- **Tutorial**: recorre las pantallas de verdad, ilumina lo importante y lo explica con una frase. Los pasos están en
  `PASOS` de `componentes/tutorialGuiado.js` y los textos en `guia.*`. Se ofrece en Mi perfil (hasta verlo o decir que
  no) y en Ajustes.
- **Aspecto** (Ajustes): tema claro, oscuro o como el móvil, y tres tamaños de letra. Se guarda en cada navegador.
  Al añadir estilos, usa siempre las variables de color y tamaños de letra en `rem`: así funcionan solos.

## Registro por pasos

1. **Crear cuenta**: solo email y contraseña (con botón de ojo para verla).
2. **Tu información**: foto, nombre, edad, género, pueblo, presentación e idiomas.
3. **Más información** (opcional): canguro → precios, zonas, disponibilidad, transporte, experiencia;
   familia → edades de los niños.

Mientras falten pasos, el perfil muestra la tarjeta *Completa tu perfil*
(`componentes/tarjetaCompletarPerfil.js`). Cada usuario guarda `pasosPerfil: { informacion, extra }`.

Los campos que están mal se marcan **en rojo** con el motivo debajo (`componentes/validacionCampos.js`).

## Cómo se guardan los datos

- Antes de pintar cada pantalla (con sesión iniciada), el router descarga de Supabase los perfiles,
  las reseñas, tus chats, tus reservas, tus bloqueos y tus favoritas (`datos/cargaDatos.js`). Las pantallas los leen al momento.
- Al guardar algo (perfil, reseña, mensaje), el botón se queda "cargando" hasta que Supabase
  responde (`componentes/botonCargando.js`). Si falla la conexión, sale un aviso y no se pierde lo escrito.
- En Supabase las columnas van en minúsculas con guiones bajos (`experiencia_anos`); en la web,
  en camelCase (`experienciaAnos`). La traducción está en `COLUMNAS_PERFIL` de `datos/usuarios.js`.
- Si una pantalla devuelve una función, el router la llama al salir de ella
  (la conversación la usa para dejar de escuchar mensajes nuevos).

## Librerías

`js/librerias/supabase.js` es la librería oficial `@supabase/supabase-js` empaquetada en un archivo,
para no depender de otras webs. Para actualizarla (en una carpeta aparte, fuera del proyecto):

```bash
npm init -y && npm i @supabase/supabase-js@2 esbuild
```

```bash
echo "export { createClient } from '@supabase/supabase-js';" > entrada.js
```

```bash
npx esbuild entrada.js --bundle --format=esm --minify --platform=browser --target=es2020 --outfile=RUTA/pagina-web/js/librerias/supabase.js
```

## Idiomas

Banderitas abajo en las pantallas de entrada y en Ajustes (`componentes/selectorIdioma.js`).
La primera vez se usa el idioma del navegador.

- Textos traducidos: en `js/idiomas/traducciones/<idioma>.js`. Se usan con `t('clave')`.
- Si una clave no existe en un idioma, sale en castellano (`es.js` es la referencia).
- **Todo traducido** a los 6 idiomas (es, ca, en, fr, it, de): todas las pantallas, avisos, errores,
  opciones de las listas (idiomas, disponibilidad, vehículo, género, orden) y plurales.
- Las listas de opciones (`datos/constantes.js`) se crean con `opcionTraducible(id, grupo)`: el texto
  sale de la clave `opciones.<grupo>.<id>`. Los nombres de los pueblos no se traducen.
- Plurales: `contarConPlural(numero, 'plural.resenas')` usa las claves `.uno` y `.varios`.
- Fechas y precios se escriben al estilo del idioma elegido (`obtenerLocaleActual()`).
- **No se traduce** lo que escribe cada persona (presentaciones, reseñas, mensajes) ni los perfiles de ejemplo.
- Los errores de Supabase se convierten en textos traducidos en `ERRORES_DE_CUENTA` (`datos/sesion.js`).
- Al añadir un texto nuevo: ponlo en `es.js` **y en los otros 5 archivos** con la misma clave.

## Convenciones de nombres

- Todo en **español** y en **camelCase**.
- **Botones** → `boton` + qué hace: `botonChat`, `botonFiltraje`, `botonEnviarMensaje`, `botonCerrarSesion`.
- **Filtros de búsqueda** → `filtraje` + qué filtra: `filtrajeLocalizacion`, `filtrajeDisponibilidad`, `filtrajeEdadNino`.
- **Campos de formulario** → `campo` + qué es: `campoNombre`, `campoPueblo`, `campoZonas`.
- **Funciones que devuelven HTML** → `crearHtml…`: `crearHtmlTarjetaCanguro`.
- **Funciones que pintan una pantalla** → `pintarPantalla…`: `pintarPantallaBusqueda`.
- **Textos traducibles** → claves con puntos por pantalla: `registro.cuenta.boton`, `error.emailInvalido`.
- **Clases CSS** → en minúsculas con guiones (BEM): `tarjeta-canguro__nombre`, `boton--principal`.

## Colores

Definidos en `css/variables.css`: **aguamarina** como color principal, **beige/marrón** de base y
pasteles de acento (melocotón, lila, mantequilla, rosa, cielo).
