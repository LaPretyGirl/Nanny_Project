# Base de datos de Cangur (Supabase)

Aquí está todo lo que hay **dentro** de Supabase: tablas, reglas de seguridad y perfiles de ejemplo.
La web se conecta a Supabase desde `pagina-web/js/datos/conexionSupabase.js`.

```
supabase/
└── migrations/
    ├── 20261222120000_estructura_inicial.sql   Tablas, seguridad (RLS), fotos y "eliminar mi cuenta"
    └── 20261222120100_perfiles_ejemplo.sql      6 canguros y 4 familias inventadas, con reseñas
```

Los archivos se pueden ejecutar **varias veces** sin romper ni duplicar nada.

## Qué hay en la base de datos

| Tabla       | Qué guarda                                                        | Quién la ve                    |
|-------------|-------------------------------------------------------------------|--------------------------------|
| `perfiles`  | Nombre, foto, edad, pueblo, precios, zonas… (uno por cuenta)      | Cualquiera con sesión iniciada |
| `resenas`   | Estrellas y texto que deja una familia a una canguro              | Cualquiera con sesión iniciada |
| `chats`     | Cada conversación entre dos personas                              | Solo esas dos personas         |
| `mensajes`  | Los mensajes de cada chat                                         | Solo esas dos personas         |

- Los **emails y contraseñas** los guarda Supabase aparte (Authentication). Nadie más ve tu email.
- Cada persona **solo puede cambiar lo suyo**: su perfil, sus reseñas y sus mensajes.
- Al **crear una cuenta**, Supabase crea su perfil solo (función `crear_perfil_de_cuenta_nueva`).
- Al **borrar una cuenta** (desde la web o desde el panel de Supabase), se borra su perfil y todo lo suyo
  (función `borrar_perfil_de_cuenta_borrada`).
- Las **fotos** van en Storage, carpeta `fotos/<id de la cuenta>/perfil.jpg`.
- **Eliminar mi cuenta** (en Ajustes) borra la cuenta, el perfil, la foto, sus reseñas y sus chats.

## Cómo instalar o actualizar las tablas

1. En Supabase, abre **SQL Editor** (icono `>_` del menú de la izquierda) → **New query**.
2. Copia **todo** el contenido de `migrations/20261222120000_estructura_inicial.sql`, pégalo y pulsa **Run**.
3. Haz lo mismo con `migrations/20261222120100_perfiles_ejemplo.sql` (si quieres los perfiles de ejemplo).

Si sale `Success. No rows returned`, está bien.

## Ajustes de Supabase que importan

En **Authentication → Sign In / Providers → Email**:

- **Confirm email**: si está **activado**, al registrarse llega un email con un enlace y hay que pulsarlo
  antes de poder entrar. Ojo: el servicio de email gratuito de Supabase solo envía **unos pocos emails por hora**.
  Para las pruebas es más cómodo **desactivarlo**; antes de abrir la web al público conviene activarlo
  y configurar un servicio de email propio (Authentication → Emails → SMTP Settings).

En **Authentication → URL Configuration**:

- **Site URL**: `https://cangur-menorca.vercel.app` (adónde lleva el enlace de los emails).

## Quitar los perfiles de ejemplo

Cuando haya canguros reales, en el SQL Editor:

```sql
delete from public.perfiles where es_ejemplo;
```

## Integración con GitHub

El proyecto de Supabase está enlazado con el repositorio. Cuando estos archivos lleguen a la rama
`main`, Supabase intentará aplicar las migraciones solo. Como se pueden ejecutar varias veces,
no pasa nada si ya las habías pegado a mano en el SQL Editor.
