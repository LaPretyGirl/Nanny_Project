-- =========================================================
-- CANGUR · BORRAR MENSAJES Y CHATS, CANCELAR CON MOTIVO Y PRECIO ESTIMADO
--
-- 1. Mensajes: cada persona puede borrar los suyos (queda "Mensaje eliminado")
-- 2. Chats: borrar un chat lo quita SOLO de tu lista, no de la otra persona
-- 3. Contrataciones: precio estimado según las tarifas de la canguro
-- 4. Cancelar una reserva aceptada exige escribir el motivo, y se
--    envía por el chat en el mismo paso
--
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. BORRAR MENSAJES PROPIOS
-- ---------------------------------------------------------
alter table public.mensajes add column if not exists eliminado boolean not null default false;

-- El texto de un mensaje eliminado se vacía de verdad
alter table public.mensajes drop constraint if exists mensajes_texto_check;
alter table public.mensajes add constraint mensajes_texto_check
  check (case when eliminado then texto = '' else char_length(texto) between 1 and 1000 end);

create or replace function public.eliminar_mensaje(mensaje_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.mensajes set texto = '', eliminado = true
  where id = mensaje_id and autor_id = auth.uid();
  if not found then
    raise exception 'Solo puedes eliminar tus mensajes';
  end if;
end;
$$;
revoke execute on function public.eliminar_mensaje(bigint) from public, anon;
grant execute on function public.eliminar_mensaje(bigint) to authenticated;


-- ---------------------------------------------------------
-- 2. BORRAR UN CHAT DE MI LISTA
--    (lo escrito hasta esta fecha no se me enseña; si me
--    vuelven a escribir, el chat reaparece solo con lo nuevo)
-- ---------------------------------------------------------
alter table public.chats_leidos add column if not exists borrado_hasta timestamptz;


-- ---------------------------------------------------------
-- 3. PRECIO ESTIMADO (orientativo: Cangur no gestiona pagos)
--    Suma del precio por hora de cada niño x horas.
--    Se guarda al pedir, para que no cambie si luego la canguro
--    cambia sus tarifas. Sin tarifa para alguna edad → vacío.
-- ---------------------------------------------------------
alter table public.contrataciones add column if not exists precio_estimado numeric(8, 2);
alter table public.contrataciones add column if not exists motivo_cancelacion text not null default ''
  check (char_length(motivo_cancelacion) <= 500);
alter table public.contrataciones add column if not exists cancelada_por uuid
  references public.perfiles (id) on delete set null;

create or replace function public.preparar_contratacion_nueva()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  las_tarifas jsonb;
  edad int;
  precio numeric;
  precio_por_hora numeric := 0;
  horas numeric;
begin
  new.precio_estimado := null;
  new.motivo_cancelacion := '';
  new.cancelada_por := null;

  -- Las edades llegan como "1, 10" (0 = menos de un año). Con otro formato no se calcula
  if new.edades_ninos !~ '^\d{1,2}(, \d{1,2})*$'
     or cardinality(string_to_array(new.edades_ninos, ', ')) <> new.numero_ninos then
    return new;
  end if;

  select p.tarifas into las_tarifas from public.perfiles p where p.id = new.canguro_id;
  foreach edad in array string_to_array(new.edades_ninos, ', ')::int[] loop
    select (t.tarifa ->> 'precioHora')::numeric into precio
    from jsonb_array_elements(las_tarifas) with ordinality as t (tarifa, orden)
    where edad between (t.tarifa ->> 'edadMinima')::numeric and (t.tarifa ->> 'edadMaxima')::numeric
    order by t.orden limit 1;
    if precio is null then
      return new;
    end if;
    precio_por_hora := precio_por_hora + precio;
  end loop;

  horas := extract(epoch from (new.hora_fin - new.hora_inicio)) / 3600;
  if horas <= 0 then
    horas := horas + 24; -- termina al día siguiente
  end if;
  if precio_por_hora * horas < 100000 then
    new.precio_estimado := round(precio_por_hora * horas, 2);
  end if;
  return new;
end;
$$;

drop trigger if exists antes_de_crear_contratacion on public.contrataciones;
create trigger antes_de_crear_contratacion
  before insert on public.contrataciones
  for each row execute function public.preparar_contratacion_nueva();


-- ---------------------------------------------------------
-- 4. CANCELAR CON MOTIVO
-- ---------------------------------------------------------
create or replace function public.controlar_cambio_de_contratacion()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  es_canguro boolean := auth.uid() = old.canguro_id;
  es_familia boolean := auth.uid() = old.familia_id;
  ya_termino boolean := old.termina_en <= (now() at time zone 'Europe/Madrid');
begin
  if auth.uid() is null then
    return new; -- cambios desde el panel de Supabase
  end if;
  -- Solo se puede cambiar el estado (y el motivo, al cancelar)
  if (new.familia_id, new.canguro_id, new.fecha, new.hora_inicio, new.hora_fin,
      new.numero_ninos, new.edades_ninos, new.notas, new.fecha_creacion, new.precio_estimado)
     is distinct from
     (old.familia_id, old.canguro_id, old.fecha, old.hora_inicio, old.hora_fin,
      old.numero_ninos, old.edades_ninos, old.notas, old.fecha_creacion, old.precio_estimado) then
    raise exception 'Solo se puede cambiar el estado de la contratación';
  end if;

  if new.estado = old.estado then
    new.motivo_cancelacion := old.motivo_cancelacion;
    new.cancelada_por := old.cancelada_por;
    new.fecha_respuesta := old.fecha_respuesta;
    return new;
  end if;

  if old.estado = 'pendiente' and new.estado in ('aceptada', 'rechazada') and es_canguro and not ya_termino then
    null; -- la canguro responde
  elsif old.estado = 'pendiente' and new.estado = 'cancelada' and es_familia then
    null; -- la familia retira la petición
  elsif old.estado = 'aceptada' and new.estado = 'cancelada' and (es_canguro or es_familia) and not ya_termino then
    if btrim(new.motivo_cancelacion) = '' then
      raise exception 'Hay que explicar por qué se cancela';
    end if;
  else
    raise exception 'Cambio de estado no permitido';
  end if;

  new.cancelada_por := case when new.estado = 'cancelada' then auth.uid() end;
  if new.estado <> 'cancelada' then
    new.motivo_cancelacion := '';
  end if;
  new.fecha_respuesta := now();
  return new;
end;
$$;

-- Cancela y manda el motivo por el chat, todo a la vez (o no se hace nada).
-- Devuelve el chat, o vacío si hay un bloqueo (entonces se cancela sin mensaje).
create or replace function public.cancelar_contratacion(contratacion_id uuid, motivo text, mensaje text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  la_familia uuid;
  la_canguro uuid;
  el_chat uuid;
begin
  select c.familia_id, c.canguro_id into la_familia, la_canguro
  from public.contrataciones c
  where c.id = contratacion_id and c.estado = 'aceptada' and auth.uid() in (c.familia_id, c.canguro_id)
  for update;
  if not found then
    raise exception 'Esta reserva no se puede cancelar';
  end if;

  update public.contrataciones
  set estado = 'cancelada', motivo_cancelacion = btrim(motivo)
  where id = contratacion_id;

  if public.hay_bloqueo(la_familia, la_canguro) then
    return null;
  end if;

  insert into public.chats (participante_a, participante_b)
  values (least(la_familia, la_canguro), greatest(la_familia, la_canguro))
  on conflict (participante_a, participante_b) do nothing;
  select c.id into el_chat from public.chats c
  where c.participante_a = least(la_familia, la_canguro) and c.participante_b = greatest(la_familia, la_canguro);

  insert into public.mensajes (chat_id, autor_id, texto) values (el_chat, auth.uid(), btrim(mensaje));
  return el_chat;
end;
$$;
revoke execute on function public.cancelar_contratacion(uuid, text, text) from public, anon;
grant execute on function public.cancelar_contratacion(uuid, text, text) to authenticated;
