# Guía para llevar Cangur

Una guía para ti, que llevas la app. Tiene tres partes:

1. **Pruébala entera** (unos 15 minutos): así la conoces como la ven los demás.
2. **Tu trabajo como responsable**: certificados, denuncias y cuentas.
3. **Antes de abrirla al público** y qué hacer si algo falla.

| Qué                | Dónde                                         |
|--------------------|-----------------------------------------------|
| La web             | <https://cangur-menorca.vercel.app>           |
| Panel de Supabase  | <https://supabase.com/dashboard> → proyecto `Nanny_Project` |

La web es para usar Cangur. **Supabase es tu panel de control**: ahí están las cuentas, los certificados
y las denuncias. La web no tiene pantalla de administración.

---

## 1. Pruébala entera

Necesitas **dos cuentas con dos emails distintos**: una de canguro y otra de familia.
Abre una en el navegador normal y la otra en una **ventana de incógnito** (o en otro móvil).

### Como canguro

1. En la portada, pulsa **Crear cuenta gratis → Soy canguro**. Pon email y contraseña y marca la casilla de
   mayor de 18 años y condiciones.
2. Completa el perfil: nombre, edad y pueblo; después precios, zonas y disponibilidad.
   Cuanto más completo, más fácil es que te encuentren con los filtros.
3. En **Perfil**, busca **Certificado de delitos sexuales** y sube un PDF o una foto cualquiera para probar.
   Saldrá "lo estamos revisando". Quien lo revisa eres tú (parte 2).

### Como familia

1. Crea la otra cuenta con **Busco canguro**.
2. En **Buscar**, elige pueblo y prueba los **Filtros**.
3. Toca el 🤍 de una tarjeta para guardarla. Con **❤️ Favoritas** ves solo las guardadas.
4. Abre el perfil de **tu canguro de prueba** y pulsa **💬 Enviar mensaje**.
   En la otra ventana aparecerá un numerito en **Chats**.
5. Vuelve a su perfil y pulsa **Pedir canguro**: día, horas y la edad de cada niño. Verás el
   **precio aproximado** → **Enviar petición**.

> A los perfiles que ponen "Ejemplo" no se les puede pedir canguro: son inventados.

### Contestar y dejar la reseña

1. **Canguro**: sale un numerito en **Reservas**. Entra y pulsa **Aceptar**.
2. **Familia**: el numerito le sale a ella. En **Reservas** la verá como "Aceptada".
3. Cuando pase la hora de fin, a la familia le sale **Deja tu reseña**. Antes no se puede.
   Puede dejar una por cada servicio, si quiere.
   Para probarlo sin esperar, pide para **hoy** y que acabe dentro de unos minutos (acéptala antes de que acabe).

### Al terminar

Borra las dos cuentas de prueba en **Ajustes → Eliminar mi cuenta**. Así no salen en la búsqueda.

---

## 2. Tu trabajo como responsable

**Nadie te avisa** cuando llega un certificado o una denuncia: tienes que entrar tú a mirar.
Con la app abierta al público, lo recomendable es:

- **Cada día**: denuncias.
- **Dos o tres veces por semana**: certificados pendientes.

### Revisar certificados

1. En Supabase abre **SQL Editor**, pega esto y pulsa **Run**:

   ```sql
   select id, nombre, certificado_archivo
   from public.perfiles
   where certificado_estado = 'pendiente';
   ```

2. Copia el `id`. Ve a **Storage → certificados**, abre la carpeta que se llama igual y mira el archivo.
3. Comprueba que:
   - es el certificado del **Registro Central de Delincuentes Sexuales** y dice que **no constan** antecedentes;
   - el **nombre** es el de esa persona;
   - es **reciente**.
4. En **Table Editor → perfiles**, busca esa fila y cambia `certificado_estado`:
   - `verificado` → sale la insignia **✅ Certificado** en su perfil;
   - `rechazado` → verá que no era válido y podrá subir otro.

La canguro ve el resultado en su Perfil, pero **no le llega ningún aviso**. Si quieres, escríbele tú.

> Es un documento muy delicado: no lo descargues ni lo reenvíes. Ante la duda, no lo verifiques.

### Revisar denuncias

1. En **SQL Editor**:

   ```sql
   select d.id, d.fecha, d.motivo, d.detalle, a.nombre as denuncia, b.nombre as denunciada
   from public.denuncias d
   left join public.perfiles a on a.id = d.denunciante_id
   left join public.perfiles b on b.id = d.denunciado_id
   where not d.revisada
   order by d.fecha desc;
   ```

2. Decide qué hacer. No le digas a la persona denunciada quién ha sido.
   Ojo: cada persona puede borrar sus propios mensajes, y entonces solo queda "Mensaje eliminado".
   Si la denuncia es seria, pide capturas a quien la hizo.
3. Cuando acabes, en **Table Editor → denuncias**, pon `revisada` en `true`.

> Si un niño puede estar en peligro, llama al **112** antes que nada, y **no borres la cuenta**:
> sus mensajes pueden hacer falta a la policía.

### Echar a alguien

1. En **Storage**, borra su carpeta (la que tiene su `id`) en `fotos` y en `certificados`.
2. En **Authentication → Users**, busca su email → **Delete user**.

Se borran también su perfil, chats, reservas y reseñas. **No se puede deshacer.**

### Quitar los perfiles de ejemplo

Cuando haya canguros de verdad, en **SQL Editor**:

```sql
delete from public.perfiles where es_ejemplo;
```

---

## 3. Antes de abrirla al público

- [ ] **Textos legales**: ahora tienen huecos sin rellenar (nombre, NIF, dirección y email). Lo dejaste pendiente.
      Consúltalo con un abogado o gestor: se guardan datos de personas y certificados muy delicados.
- [ ] **Confirmar el email**: ahora cualquiera puede registrarse con un email inventado. Se activa en Supabase →
      Authentication → Sign In / Providers → Email → **Confirm email**, y necesita un servicio de email propio.
- [ ] **Perfiles de ejemplo**: quítalos.
- [ ] **Pruébala en un móvil de verdad**, también instalada como app (la tarjeta está en **Ajustes**).

### Si algo falla

| Qué pasa                                   | Qué hacer                                                                 |
|--------------------------------------------|---------------------------------------------------------------------------|
| Se ve una versión antigua                  | Recarga. Si está instalada como app, ciérrala del todo y vuelve a abrirla |
| No carga ningún perfil ni chat             | Mira la conexión y entra en Supabase: si el proyecto sale en pausa, reactívalo |
| No sale el numerito                        | Solo se actualiza con la app abierta; no son notificaciones del móvil     |
| No puede dejar una reseña                  | La reserva tiene que estar **aceptada** y haber **terminado**             |
| No encuentra a alguien en la búsqueda      | Puede haber un bloqueo (Ajustes → Personas bloqueadas) o un filtro puesto |
| Alguien eligió mal canguro o familia       | Solo se elige una vez: que elimine su cuenta y cree otra                  |

### Lo que no debes hacer

- No borres nada en **Project Settings → API Keys**: la web dejaría de funcionar.
- No compartas la clave `service_role` / `secret` de Supabase con nadie: da acceso a todo.
- En **Table Editor** los cambios son reales y al momento. Mira dos veces antes de guardar.
