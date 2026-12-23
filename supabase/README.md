# Base de datos de Cangur (Supabase)

Aquí está todo lo que hay **dentro** de Supabase: tablas, reglas de seguridad y perfiles de ejemplo.
La web se conecta a Supabase desde `pagina-web/js/datos/conexionSupabase.js`.

```
supabase/
└── migrations/
    ├── 20261222120000_estructura_inicial.sql          Tablas, seguridad (RLS), fotos y "eliminar mi cuenta"
    ├── 20261222120100_perfiles_ejemplo.sql             6 canguros y 4 familias inventadas, con reseñas
    ├── 20261223100000_contrataciones_y_confianza.sql   Contratar, reseñas solo tras contratar, bloqueos,
    │                                                   denuncias, certificados, 18+, entrar con Google
    ├── 20261224100000_avisos_y_favoritos.sql           Mensajes sin leer, favoritos, peticiones en directo
    ├── 20261225100000_borrar_mensajes_y_cancelar.sql   Borrar mensajes y chats, cancelar con motivo, precio estimado
    ├── 20261226100000_resenas_por_servicio_y_horarios.sql  Una reseña por servicio, sin dos reservas a la vez
    ├── 20261227100000_revisar_certificados.sql        Administradoras y revisión de certificados desde la web
    ├── 20261228100000_notificaciones.sql              Notificaciones en el móvil
    └── 20261229100000_certificados_automaticos.sql    Verificación automática y caducidad de los certificados
```

Los archivos se pueden ejecutar **varias veces** sin romper ni duplicar nada.

## Qué hay en la base de datos

| Tabla       | Qué guarda                                                        | Quién la ve                    |
|-------------|-------------------------------------------------------------------|--------------------------------|
| `perfiles`  | Nombre, foto, edad, pueblo, precios, zonas… (uno por cuenta)      | Cualquiera con sesión iniciada |
| `resenas`   | Estrellas y texto que deja una familia a una canguro              | Cualquiera con sesión iniciada |
| `chats`     | Cada conversación entre dos personas                              | Solo esas dos personas         |
| `mensajes`  | Los mensajes de cada chat                                         | Solo esas dos personas         |
| `contrataciones` | Peticiones de canguro: día, horas, niños, notas y estado     | Solo la familia y la canguro   |
| `chats_leidos` | Hasta cuándo ha leído (o borrado) cada persona cada chat       | Solo esa persona               |
| `favoritos` | Canguros guardadas con el corazón                                 | Solo quien las guarda          |
| `administradores` | Cuentas que pueden revisar certificados                     | **Nadie** desde la web         |
| `bloqueos`  | Quién ha bloqueado a quién                                        | Las dos personas implicadas    |
| `denuncias` | Denuncias: motivo y detalle                                       | **Nadie** desde la web: solo tú, en el panel |

- Los **emails y contraseñas** los guarda Supabase aparte (Authentication). Nadie más ve tu email.
- Cada persona **solo puede cambiar lo suyo**: su perfil, sus reseñas y sus mensajes.
- Al **crear una cuenta**, Supabase crea su perfil solo (función `crear_perfil_de_cuenta_nueva`).
- Al **borrar una cuenta** (desde la web o desde el panel de Supabase), se borra su perfil y todo lo suyo
  (función `borrar_perfil_de_cuenta_borrada`).
- Las **fotos** van en Storage, carpeta `fotos/<id de la cuenta>/perfil.jpg`.
- **Eliminar mi cuenta** (en Ajustes) borra la cuenta, el perfil, la foto, el certificado, sus reseñas,
  sus chats y sus reservas.

### Reglas que pone Supabase (aunque alguien intente saltarse la web)

- **Reseñas**: una por cada contratación **aceptada** que **ya ha terminado** (función `puedo_resenar_servicio`). Las horas son las de Menorca.
- **Contratar**: solo familias, solo a canguros reales (no de ejemplo), solo para hoy o días futuros y sin bloqueo.
- **Estados**: la canguro acepta o rechaza; la familia retira su petición; cualquiera cancela una aceptada antes
  de que termine. Día, horas y notas no se pueden cambiar después (función `controlar_cambio_de_contratacion`).
- **Horarios**: no se aceptan dos reservas a la vez para la misma canguro, ni que una familia la pida dos veces a la
  vez (función `comprobar_hueco_de_canguro`, errores `CG001` y `CG002`).
- **Bloqueos**: con un bloqueo no se pueden abrir chats, escribir mensajes ni contratar (función `hay_bloqueo`).
- **Edad**: mínimo 18 años.
- **Rol**: se elige una sola vez. **Certificado**: la persona solo puede ponerlo "pendiente";
  "verificado" o "rechazado" solo se pone desde el panel (función `proteger_campos_del_perfil`).
- **Cancelar** una reserva aceptada: hay que escribir el motivo, que se guarda en `motivo_cancelacion` y se manda
  por el chat (función `cancelar_contratacion`).
- **Borrar mensajes**: solo los propios. El texto se borra de verdad y queda "Mensaje eliminado" (función `eliminar_mensaje`).
  Borrar un chat solo lo quita de la lista de quien lo borra.
- **Precio estimado**: lo calcula Supabase al pedir, con las tarifas de ese momento (función `preparar_contratacion_nueva`).
- **Sin pagos**: no hay ninguna tabla de dinero. El pago se acuerda fuera de la app.

## Cómo instalar o actualizar las tablas

1. En Supabase, abre **SQL Editor** (icono `>_` del menú de la izquierda) → **New query**.
2. Copia **todo** el contenido de `migrations/20261222120000_estructura_inicial.sql`, pégalo y pulsa **Run**.
3. Haz lo mismo con `migrations/20261222120100_perfiles_ejemplo.sql` (si quieres los perfiles de ejemplo).
4. Y con `migrations/20261223100000_contrataciones_y_confianza.sql`.
5. Y con `migrations/20261224100000_avisos_y_favoritos.sql`.
6. Y con `migrations/20261225100000_borrar_mensajes_y_cancelar.sql`.
7. Y con `migrations/20261226100000_resenas_por_servicio_y_horarios.sql`.
8. Y con `migrations/20261227100000_revisar_certificados.sql`.
9. Y con `migrations/20261228100000_notificaciones.sql` (y su clave: ver Notificaciones).
10. Y con `migrations/20261229100000_certificados_automaticos.sql`.

Si sale `Success. No rows returned`, está bien.

## Ajustes de Supabase que importan

En **Authentication → Sign In / Providers → Email**:

- **Confirm email**: si está **activado**, al registrarse llega un email con un enlace y hay que pulsarlo
  antes de poder entrar. Ojo: el servicio de email gratuito de Supabase solo envía **unos pocos emails por hora**.
  Para las pruebas es más cómodo **desactivarlo**; antes de abrir la web al público conviene activarlo
  y configurar un servicio de email propio (Authentication → Emails → SMTP Settings).

En **Authentication → URL Configuration**:

- **Site URL**: `https://cangur-menorca.vercel.app` (adónde lleva el enlace de los emails).

## Correo de Cangur

Hace falta para recuperar la contraseña (y para confirmar emails). Con una cuenta de Gmail **solo para Cangur**, con
verificación en dos pasos y una *contraseña de aplicación* (<https://myaccount.google.com/apppasswords>):

1. **Authentication → Emails → SMTP Settings** → *Enable custom SMTP*:

   | Casilla | Valor |
   |---|---|
   | Sender email | el Gmail de Cangur |
   | Sender name | `Cangur` |
   | Host | `smtp.gmail.com` |
   | Port number | `465` |
   | Username | el Gmail de Cangur |
   | Password | la contraseña de aplicación (16 letras, sin espacios) |

2. **Authentication → Emails → Templates → Reset password**: asunto `Tu código de Cangur` y, en el cuerpo, el
   contenido de `emails/recuperar-contrasena.html`. Es un **código** (`{{ .Token }}`) y no un enlace, porque en el
   iPhone los enlaces no se abren en la app instalada.

Gmail deja enviar unos 500 emails al día. Si se cambia la contraseña de esa cuenta, hay que crear otra de aplicación.

## Revisar certificados

La mayoría se verifican solos (`pagina-web/api/verificar-certificado.js`). Un certificado vale **1 año**: la tarea diaria
`caducidad-certificados` (pg_cron, función `revisar_caducidades`) recuerda a los 6 meses y lo caduca al año.
Lo que no se puede verificar solo queda en `certificados_revision`, con el motivo.

Se hace **desde la web**: Ajustes → **Revisar certificados** (el botón Ajustes lleva un numerito si hay pendientes).
Al aceptar o rechazar, el archivo se borra; solo quedan el resultado y la fecha (`certificado_revisado_en`).

Para que una cuenta pueda hacerlo, en el SQL Editor (con el email con el que entra en Cangur):

```sql
insert into public.administradores (usuario_id)
select id from auth.users where email = 'EMAIL-DE-LA-CUENTA'
on conflict do nothing;
```

Para quitarle el permiso, borra su fila en **Table Editor → administradores**. Para pasar la administración a otra
cuenta: primero añade la nueva y comprueba que entra; después quita la antigua. Quien administra no puede revisar su
propio certificado, y las notificaciones llegan al móvil donde esa cuenta tiene la sesión abierta.

## Revisar denuncias

En **Table Editor → denuncias** salen todas, con quién denuncia (`denunciante_id`), a quién (`denunciado_id`),
el motivo y el detalle. Cuando la revises, marca `revisada = true`. Si hay que echar a alguien,
bórrale la cuenta en **Authentication → Users** (se borra todo lo suyo).

```sql
select d.fecha, d.motivo, d.detalle, a.nombre as denuncia, b.nombre as denunciada
from public.denuncias d
left join public.perfiles a on a.id = d.denunciante_id
left join public.perfiles b on b.id = d.denunciado_id
where not d.revisada order by d.fecha desc;
```

## Activar "Continuar con Google"

El botón ya está en la web; mientras no se active, avisa de que aún no está disponible.

1. En <https://console.cloud.google.com>: crea un proyecto → **APIs y servicios → Pantalla de consentimiento
   de OAuth** (tipo *Externo*, nombre *Cangur*) → **Credenciales → Crear credenciales → ID de cliente de OAuth**
   → tipo **Aplicación web**.
2. En **URIs de redireccionamiento autorizados** pon:
   `https://uyebtpibvelgfkkdwelq.supabase.co/auth/v1/callback`
3. Copia el **ID de cliente** y el **Secreto de cliente**.
4. En Supabase: **Authentication → Sign In / Providers → Google** → actívalo y pega los dos valores → **Save**.

**Ya está activado.** El botón es el oficial de Google (`pagina-web/js/componentes/botonGoogle.js`): la ventana
se abre desde la web, así que Google pone "cangur-menorca.vercel.app" y no la dirección de Supabase.
Para eso, en Google Cloud → Clientes → *Cangur web* → **Orígenes de JavaScript autorizados** tiene que estar
`https://cangur-menorca.vercel.app`. El ID de cliente (público) está en `pagina-web/js/datos/conexionGoogle.js`.
Si la librería de Google no carga, sale nuestro botón y avisa de que recargue o entre con su email.
La web **nunca** usa la página de Supabase para Google, así que en Google Cloud se puede quitar el dominio
`uyebtpibvelgfkkdwelq.supabase.co` de "Dominios autorizados" y su URI de redireccionamiento.

Para que Google ponga **"Cangur"** en lugar de la dirección hay que pedir la *verificación de marca*
(Google Cloud → Google Auth Platform → **Centro de verificación**), que tarda unos días. Requisitos:
- La web verificada en Google Search Console (✅ hecho: etiqueta `google-site-verification` en `index.html`).
- Textos legales sin huecos (`pagina-web/js/idiomas/textosLegales.js`).
- Solo `cangur-menorca.vercel.app` en "Dominios autorizados".

Quien entra con Google desde "Crear cuenta" ya ha elegido canguro o familia; si entra desde "Iniciar sesión"
sin tener cuenta, la web le pregunta qué es (pantalla `#/elegir-rol`).

## Notificaciones

Algo pasa (mensaje, petición…) → un *trigger* llama a `notificar` → `pg_net` llama a
`https://cangur-menorca.vercel.app/api/enviar-notificacion` → Apple/Google/Mozilla la llevan al móvil.

- La clave compartida está en la tabla `secretos_internos` (`clave = 'notificaciones'`) y en Vercel
  (`NOTIFICACIONES_CLAVE`). Tienen que ser iguales. **No la pongas en ningún archivo del proyecto.**
- En Vercel están también `VAPID_CLAVE_PUBLICA` y `VAPID_CLAVE_PRIVADA`. Si se cambian, todo el mundo tiene que
  volver a activar los avisos.
- Para pararlas todas: borra esa fila de `secretos_internos`.
- Si no llegan, mira las respuestas: `select status_code, content, error_msg from net._http_response order by created desc limit 10;`
  (200 = bien, 401 = las claves no coinciden).

## Quitar los perfiles de ejemplo

Cuando haya canguros reales, en el SQL Editor:

```sql
delete from public.perfiles where es_ejemplo;
```

## Integración con GitHub

El proyecto de Supabase está enlazado con el repositorio. Cuando estos archivos lleguen a la rama
`main`, Supabase intentará aplicar las migraciones solo. Como se pueden ejecutar varias veces,
no pasa nada si ya las habías pegado a mano en el SQL Editor.
