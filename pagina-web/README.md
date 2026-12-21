# Página web de Cangur

Web hecha con **HTML, CSS y JavaScript sin librerías**: se puede leer y editar todo directamente.

## Cómo abrirla

Usa módulos de JavaScript, así que **no funciona con doble clic en `index.html`**:
hay que abrirla desde un pequeño servidor local. Cualquiera de estas opciones vale:

- **VS Code**: extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*.
- **Terminal** (dentro de `pagina-web/`):

  ```bash
  python3 -m http.server 8000
  ```

  y abre <http://localhost:8000>.

> Por ahora los datos (cuentas, chats, reseñas) se guardan **en tu navegador** (localStorage).
> Sirve para probarlo todo, pero cada navegador tiene sus propios datos. Más adelante
> conectaremos un servidor real.
> Para probar el chat entre dos personas: crea dos cuentas, cierra sesión y entra con la otra.

## Estructura

```
pagina-web/
├── index.html                 Página única: aquí se pintan todas las pantallas
├── css/
│   ├── principal.css          Importa todos los demás CSS (es el único que carga index.html)
│   ├── variables.css          🎨 COLORES, tamaños, sombras → cambia aquí el aspecto de toda la web
│   ├── base.css               Reset, fondo y estilos comunes de pantalla
│   ├── componentes/           Un archivo por pieza reutilizable (botones, chips, tarjetas…)
│   └── pantallas/             Un archivo por pantalla (registro, perfil, chats, búsqueda, ajustes)
├── js/
│   ├── app.js                 Punto de entrada: carga los ejemplos y arranca el router
│   ├── router.js              Qué pantalla se ve según la URL (#/perfil, #/chats…)
│   ├── datos/                 Leer y guardar datos (usuarios, sesión, reseñas, chats)
│   │   ├── constantes.js      Pueblos, idiomas, disponibilidad… → añade opciones aquí
│   │   ├── almacenamiento.js  Única capa que toca localStorage (se cambiará por el servidor)
│   │   └── datosEjemplo.js    Canguros inventados para probar
│   ├── idiomas/
│   │   ├── idiomas.js         t('clave') → texto en el idioma elegido; lista de idiomas
│   │   └── traducciones/      Un archivo por idioma: es, ca, en, fr, it, de
│   ├── logica/
│   │   ├── busquedaCanguros.js  Filtros y orden de la búsqueda (recomendados, puntuación…)
│   │   └── validacionCuenta.js  Comprobar email y contraseña
│   ├── componentes/           Piezas de HTML reutilizables (barra, avatar, estrellas, formulario…)
│   ├── pantallas/             Una pantalla por archivo: pintarPantallaX(contenedor)
│   └── utilidades/            Funciones pequeñas (texto, imágenes, contraseñas, navegación)
└── img/                       Imágenes de la web
```

## Pantallas y rutas

| Ruta                 | Archivo                                | Qué es                                  |
|----------------------|----------------------------------------|-----------------------------------------|
| `#/registro`         | `pantallas/pantallaRegistro.js`        | Elegir rol (canguro / familia)          |
| `#/registro/canguro` | `pantallas/pantallaRegistro.js`        | Crear cuenta: solo email y contraseña   |
| `#/registro/cliente` | `pantallas/pantallaRegistro.js`        | Crear cuenta: solo email y contraseña   |
| `#/iniciar-sesion`   | `pantallas/pantallaInicioSesion.js`    | Entrar con email y contraseña           |
| `#/perfil`           | `pantallas/pantallaPerfil.js`          | 1ª pestaña: tu perfil                   |
| `#/perfil/editar`    | `pantallas/pantallaEditarPerfil.js`    | Editar tu perfil (todo junto)           |
| `#/completar-perfil/2` | `pantallas/pantallaCompletarPerfil.js` | Paso 2: tu información (solo el nombre es obligatorio) |
| `#/completar-perfil/3` | `pantallas/pantallaCompletarPerfil.js` | Paso 3: más información (todo opcional) |
| `#/chats`            | `pantallas/pantallaChats.js`           | 2ª pestaña: lista de chats              |
| `#/chats/ID`         | `pantallas/pantallaConversacion.js`    | Un chat abierto                         |
| `#/busqueda`         | `pantallas/pantallaBusqueda.js`        | 3ª pestaña: buscar y filtrar canguros   |
| `#/canguro/ID`       | `pantallas/pantallaDetalleCanguro.js`  | Perfil de una canguro + reseñas         |
| `#/ajustes`          | `pantallas/pantallaAjustes.js`         | 4ª pestaña: ajustes                     |

## Registro por pasos

1. **Crear cuenta**: solo email y contraseña (con botón de ojo para verla).
2. **Tu información**: foto, nombre, edad, género, pueblo, presentación e idiomas.
3. **Más información** (opcional): canguro → precios, zonas, disponibilidad, transporte, experiencia;
   familia → edades de los niños.

Mientras falten pasos, el perfil muestra la tarjeta *Completa tu perfil*
(`componentes/tarjetaCompletarPerfil.js`). Cada usuario guarda `pasosPerfil: { informacion, extra }`.

Los campos que están mal se marcan **en rojo** con el motivo debajo (`componentes/validacionCampos.js`).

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
