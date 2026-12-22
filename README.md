# Cangur · Canguros de confianza en Menorca

App para encontrar canguros de confianza en Menorca: perfiles, precios por edad,
zonas, disponibilidad, idiomas, chat, **pedir canguro por la app** (sin pagos: el dinero se acuerda fuera)
y reseñas solo de quien la ha contratado. Seguridad: certificado de delitos sexuales verificado,
denunciar y bloquear, solo mayores de 18.

Primero la hacemos como **página web**. Si funciona, la convertiremos en app.

## Organización del proyecto

```
Nanny_Project/
├── pagina-web/   → Toda la web (HTML, CSS, JavaScript). Ver pagina-web/README.md
├── supabase/     → La base de datos: tablas, reglas de seguridad y perfiles de ejemplo. Ver supabase/README.md
└── documentos/   → Documentos del proyecto (ideas, diseño, notas…), separados del código
```

## Dónde está publicada

- Web: <https://cangur-menorca.vercel.app> (Vercel)
- Base de datos y cuentas: Supabase, proyecto `Nanny_Project`

## Antes de abrirla al público

- Rellenar los datos de la responsable en `pagina-web/js/idiomas/textosLegales.js` y que un abogado o gestor
  revise la privacidad y las condiciones.
- Activar **Confirm email** y un servicio de email propio, y **Continuar con Google** (ver `supabase/README.md`).

## Cómo abrir la web

Ver las instrucciones en [`pagina-web/README.md`](pagina-web/README.md).
