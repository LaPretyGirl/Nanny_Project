-- =========================================================
-- CANGUR · NOTIFICACIONES EN EL MÓVIL (con la app cerrada)
--
-- Cuando pasa algo importante, Supabase llama a la web
-- (pagina-web/api/enviar-notificacion.js, en Vercel), que la envía al móvil.
--
-- Hace falta una clave compartida entre Supabase y Vercel. NO está en
-- este archivo: ver supabase/README.md → "Notificaciones".
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================

create extension if not exists pg_net;


-- ---------------------------------------------------------
-- 1. TABLAS
-- ---------------------------------------------------------
-- Claves internas: sin reglas de acceso, no se ven ni se cambian desde la web
create table if not exists public.secretos_internos (
  clave  text primary key,
  valor  text not null
);
alter table public.secretos_internos enable row level security;
revoke all on public.secretos_internos from anon, authenticated;

-- Un móvil o navegador que ha dado permiso (una persona puede tener varios)
create table if not exists public.suscripciones_notificaciones (
  direccion   text primary key check (direccion like 'https://%' and char_length(direccion) <= 1000),
  usuario_id  uuid not null references public.perfiles (id) on delete cascade,
  p256dh      text not null check (char_length(p256dh) <= 200),
  auth        text not null check (char_length(auth) <= 100),
  idioma      text not null default 'es' check (idioma in ('es', 'ca', 'en', 'fr', 'it', 'de')),
  fecha       timestamptz not null default now()
);
create index if not exists suscripciones_por_usuario on public.suscripciones_notificaciones (usuario_id);
-- Solo se usa a través de las funciones de abajo
alter table public.suscripciones_notificaciones enable row level security;
revoke all on public.suscripciones_notificaciones from anon, authenticated;


-- ---------------------------------------------------------
-- 2. ENVIAR
--    Nunca hace fallar lo que la persona estaba haciendo: si la
--    notificación no se puede enviar, el mensaje o la petición se guardan igual.
-- ---------------------------------------------------------
create or replace function public.notificar(destinatario uuid, tipo text, nombre text, ruta text, etiqueta text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  la_clave text;
  los_moviles jsonb;
begin
  select s.valor into la_clave from public.secretos_internos s where s.clave = 'notificaciones';
  select jsonb_agg(jsonb_build_object('direccion', m.direccion, 'p256dh', m.p256dh, 'auth', m.auth, 'idioma', m.idioma))
    into los_moviles
  from (select * from public.suscripciones_notificaciones n
        where n.usuario_id = destinatario order by n.fecha desc limit 10) m;
  if la_clave is null or los_moviles is null then
    return;
  end if;

  perform net.http_post(
    url := 'https://cangur-menorca.vercel.app/api/enviar-notificacion',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || la_clave),
    body := jsonb_build_object('tipo', tipo, 'nombre', left(nombre, 80), 'ruta', ruta, 'etiqueta', etiqueta, 'moviles', los_moviles),
    timeout_milliseconds := 10000
  );
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
end;
$$;
revoke execute on function public.notificar(uuid, text, text, text, text) from public, anon, authenticated;


-- ---------------------------------------------------------
-- 3. DESDE LA WEB: activar, desactivar y probar
-- ---------------------------------------------------------
create or replace function public.guardar_suscripcion(la_direccion text, la_p256dh text, la_auth text, el_idioma text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Hay que iniciar sesión';
  end if;
  -- Si en este móvil había otra cuenta, ahora es de esta
  insert into public.suscripciones_notificaciones (direccion, usuario_id, p256dh, auth, idioma)
  values (la_direccion, auth.uid(), la_p256dh, la_auth, el_idioma)
  on conflict (direccion) do update
    set usuario_id = excluded.usuario_id, p256dh = excluded.p256dh, auth = excluded.auth,
        idioma = excluded.idioma, fecha = now();
end;
$$;

create or replace function public.quitar_suscripcion(la_direccion text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.suscripciones_notificaciones where direccion = la_direccion and usuario_id = auth.uid();
$$;

/* ¿Está todo preparado? La web solo ofrece activarlas si es que sí */
create or replace function public.hay_notificaciones()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.secretos_internos where clave = 'notificaciones');
$$;

-- Se envía una de prueba a una misma al activarlas
create or replace function public.probar_notificacion()
returns void
language sql
security definer
set search_path = ''
as $$
  select public.notificar(auth.uid(), 'prueba', '', 'ajustes', 'prueba');
$$;

revoke execute on function public.guardar_suscripcion(text, text, text, text) from public, anon;
revoke execute on function public.quitar_suscripcion(text) from public, anon;
revoke execute on function public.hay_notificaciones() from public, anon;
revoke execute on function public.probar_notificacion() from public, anon;
grant execute on function public.guardar_suscripcion(text, text, text, text) to authenticated;
grant execute on function public.quitar_suscripcion(text) to authenticated;
grant execute on function public.hay_notificaciones() to authenticated;
grant execute on function public.probar_notificacion() to authenticated;

-- La función de Vercel avisa de los móviles que ya no existen (app borrada, permiso quitado)
create or replace function public.borrar_suscripcion_caducada(la_direccion text, la_clave text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.suscripciones_notificaciones
  where direccion = la_direccion
    and exists (select 1 from public.secretos_internos s where s.clave = 'notificaciones' and s.valor = la_clave);
$$;
revoke execute on function public.borrar_suscripcion_caducada(text, text) from public;
grant execute on function public.borrar_suscripcion_caducada(text, text) to anon, authenticated;


-- ---------------------------------------------------------
-- 4. CUÁNDO SE AVISA
-- ---------------------------------------------------------
create or replace function public.nombre_de(persona uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(nullif(p.nombre, ''), 'Cangur') from public.perfiles p where p.id = persona;
$$;
revoke execute on function public.nombre_de(uuid) from public, anon, authenticated;

-- Reservas: petición nueva → canguro; respuesta → familia; cancelación → la otra persona
create or replace function public.notificar_contratacion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Varios días pedidos o contestados a la vez: una sola notificación
  if tg_op = 'INSERT' then
    if not exists (
      select 1 from public.contrataciones c
      where c.familia_id = new.familia_id and c.canguro_id = new.canguro_id
        and c.fecha_creacion = new.fecha_creacion and c.id <> new.id
    ) then
      perform public.notificar(new.canguro_id, 'peticion', public.nombre_de(new.familia_id), 'contrataciones', 'peticion-' || new.familia_id);
    end if;
  elsif new.estado is distinct from old.estado then
    if new.estado in ('aceptada', 'rechazada') and not exists (
      select 1 from public.contrataciones c
      where c.familia_id = new.familia_id and c.canguro_id = new.canguro_id
        and c.fecha_creacion = new.fecha_creacion and c.id <> new.id
        and c.estado = new.estado and c.fecha_respuesta > now() - interval '2 minutes'
    ) then
      perform public.notificar(new.familia_id, new.estado, public.nombre_de(new.canguro_id),
        'contrataciones/' || case when new.estado = 'aceptada' then 'aceptadas' else 'hechas' end,
        new.estado || '-' || new.canguro_id);
    elsif new.estado = 'cancelada' and old.estado = 'aceptada' and new.cancelada_por is not null then
      perform public.notificar(
        case when new.cancelada_por = new.familia_id then new.canguro_id else new.familia_id end,
        'cancelada', public.nombre_de(new.cancelada_por), 'contrataciones/hechas', 'cancelada-' || new.id);
      -- El motivo se manda por el chat justo después: que no lleguen dos
      perform set_config('cangur.ya_notificada', 'si', true);
    end if;
  end if;
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists notificar on public.contrataciones;
create trigger notificar after insert or update on public.contrataciones
  for each row execute function public.notificar_contratacion();

-- Mensajes: a la otra persona del chat, sin enseñar lo que pone el mensaje
create or replace function public.notificar_mensaje()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  la_otra uuid;
begin
  if current_setting('cangur.ya_notificada', true) = 'si' then
    return null;
  end if;
  select case when c.participante_a = new.autor_id then c.participante_b else c.participante_a end
    into la_otra from public.chats c where c.id = new.chat_id;
  perform public.notificar(la_otra, 'mensaje', public.nombre_de(new.autor_id), 'chats/' || new.chat_id, 'chat-' || new.chat_id);
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists notificar on public.mensajes;
create trigger notificar after insert on public.mensajes
  for each row execute function public.notificar_mensaje();

-- Certificado: subido → quien administra; revisado → la canguro
create or replace function public.notificar_certificado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.certificado_estado = 'pendiente' then
    perform public.notificar(a.usuario_id, 'certificado_nuevo', public.nombre_de(new.id), 'revisar-certificados', 'certificado-' || new.id)
    from public.administradores a where a.usuario_id <> new.id;
  elsif new.certificado_estado in ('verificado', 'rechazado') then
    perform public.notificar(new.id, 'certificado_' || new.certificado_estado, '', 'perfil', 'certificado');
  end if;
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists notificar_certificado on public.perfiles;
create trigger notificar_certificado after update of certificado_estado on public.perfiles
  for each row when (new.certificado_estado is distinct from old.certificado_estado)
  execute function public.notificar_certificado();

-- Denuncia nueva → quien administra (sin nombres)
create or replace function public.notificar_denuncia()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notificar(a.usuario_id, 'denuncia', '', 'ajustes', 'denuncia') from public.administradores a;
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists notificar on public.denuncias;
create trigger notificar after insert on public.denuncias
  for each row execute function public.notificar_denuncia();
