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
│   ├── logica/
│   │   └── busquedaCanguros.js  Filtros y orden de la búsqueda (recomendados, puntuación…)
│   ├── componentes/           Piezas de HTML reutilizables (barra, avatar, estrellas, formulario…)
│   ├── pantallas/             Una pantalla por archivo: pintarPantallaX(contenedor)
│   └── utilidades/            Funciones pequeñas (texto, imágenes, contraseñas, navegación)
└── img/                       Imágenes de la web
```

## Pantallas y rutas

| Ruta                 | Archivo                                | Qué es                                  |
|----------------------|----------------------------------------|-----------------------------------------|
| `#/registro`         | `pantallas/pantallaRegistro.js`        | Elegir rol (canguro / familia) y registro |
| `#/iniciar-sesion`   | `pantallas/pantallaInicioSesion.js`    | Entrar con email y contraseña           |
| `#/perfil`           | `pantallas/pantallaPerfil.js`          | 1ª pestaña: tu perfil                   |
| `#/perfil/editar`    | `pantallas/pantallaEditarPerfil.js`    | Editar tu perfil                        |
| `#/chats`            | `pantallas/pantallaChats.js`           | 2ª pestaña: lista de chats              |
| `#/chats/ID`         | `pantallas/pantallaConversacion.js`    | Un chat abierto                         |
| `#/busqueda`         | `pantallas/pantallaBusqueda.js`        | 3ª pestaña: buscar y filtrar canguros   |
| `#/canguro/ID`       | `pantallas/pantallaDetalleCanguro.js`  | Perfil de una canguro + reseñas         |
| `#/ajustes`          | `pantallas/pantallaAjustes.js`         | 4ª pestaña: ajustes                     |

## Convenciones de nombres

- Todo en **español** y en **camelCase**.
- **Botones** → `boton` + qué hace: `botonChat`, `botonFiltraje`, `botonEnviarMensaje`, `botonCerrarSesion`.
- **Filtros de búsqueda** → `filtraje` + qué filtra: `filtrajeLocalizacion`, `filtrajeDisponibilidad`, `filtrajeEdadNino`.
- **Campos de formulario** → `campo` + qué es: `campoNombre`, `campoPueblo`, `campoZonas`.
- **Funciones que devuelven HTML** → `crearHtml…`: `crearHtmlTarjetaCanguro`.
- **Funciones que pintan una pantalla** → `pintarPantalla…`: `pintarPantallaBusqueda`.
- **Clases CSS** → en minúsculas con guiones (BEM): `tarjeta-canguro__nombre`, `boton--principal`.

## Colores

Definidos en `css/variables.css`: **aguamarina** como color principal, **beige/marrón** de base y
pasteles de acento (melocotón, lila, mantequilla, rosa, cielo).
