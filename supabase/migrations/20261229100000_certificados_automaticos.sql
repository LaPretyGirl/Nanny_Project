-- =========================================================
-- CANGUR · CERTIFICADOS: VERIFICACIÓN AUTOMÁTICA Y CADUCIDAD
--
-- 1. La función api/verificar-certificado.js comprueba la firma del
--    Ministerio y dice aquí el resultado. Solo si no puede, avisa a
--    quien administra, con el motivo.
-- 2. Un certificado vale 1 año desde que se verifica: a los 6 meses se
--    recuerda, y al año caduca, se quita la insignia y se avisa.
--
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================

create extension if not exists pg_cron;


-- ---------------------------------------------------------
-- 1. COLUMNAS Y TABLAS
-- ---------------------------------------------------------
alter table public.perfiles drop constraint if exists perfiles_certificado_estado_valido;
alter table public.perfiles add constraint perfiles_certificado_estado_valido
  check (certificado_estado in ('pendiente', 'verificado', 'rechazado', 'caducado'));

alter table public.perfiles add column if not exists certificado_recordado boolean not null default false;

-- Los que ya estaban verificados sin fecha cuentan desde hoy
update public.perfiles set certificado_revisado_en = (now() at time zone 'Europe/Madrid')::date
where certificado_estado = 'verificado' and certificado_revisado_en is null;

-- Por qué no se ha podido verificar solo (se borra al decidir o al subir otro)
create table if not exists public.certificados_revision (
  persona_id  uuid primary key references public.perfiles (id) on delete cascade,
  motivo      text not null check (char_length(motivo) <= 40),
  fecha       timestamptz not null default now()
);
alter table public.certificados_revision enable row level security;
drop policy if exists "certificados_revision: ver" on public.certificados_revision;
create policy "certificados_revision: ver" on public.certificados_revision
  for select to authenticated using (persona_id = auth.uid() or public.es_administrador());


-- ---------------------------------------------------------
-- 2. RESULTADO DE LA VERIFICACIÓN AUTOMÁTICA
--    Solo la función de Vercel conoce la clave.
-- ---------------------------------------------------------
create or replace function public.resultado_verificacion(persona uuid, la_clave text, es_valido boolean, el_motivo text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null or not exists (
    select 1 from public.secretos_internos s where s.clave = 'notificaciones' and s.valor = la_clave
  ) then
    raise exception 'No permitido';
  end if;

  if es_valido then
    if exists (
      select 1 from storage.objects o
      where o.bucket_id = 'certificados' and (storage.foldername(o.name))[1] = persona::text
    ) then
      raise exception 'Primero hay que borrar el archivo';
    end if;
    update public.perfiles
    set certificado_estado = 'verificado', certificado_archivo = null,
        certificado_revisado_en = (now() at time zone 'Europe/Madrid')::date
    where id = persona and certificado_estado = 'pendiente' and rol = 'canguro';
    if not found then
      raise exception 'Este certificado ya no está pendiente';
    end if;
  elsif exists (select 1 from public.perfiles p where p.id = persona and p.certificado_estado = 'pendiente') then
    insert into public.certificados_revision (persona_id, motivo)
    values (persona, coalesce(left(el_motivo, 40), 'tecnico'))
    on conflict (persona_id) do update set motivo = excluded.motivo, fecha = now();
  end if;
end;
$$;
revoke execute on function public.resultado_verificacion(uuid, text, boolean, text) from public, authenticated;
grant execute on function public.resultado_verificacion(uuid, text, boolean, text) to anon;

-- A quien administra solo se le avisa de los que hay que mirar a mano
create or replace function public.notificar_revision_manual()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notificar(a.usuario_id, 'certificado_nuevo', public.nombre_de(new.persona_id), 'revisar-certificados', 'certificado-' || new.persona_id)
  from public.administradores a where a.usuario_id <> new.persona_id;
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;
drop trigger if exists notificar on public.certificados_revision;
create trigger notificar after insert or update on public.certificados_revision
  for each row execute function public.notificar_revision_manual();


-- ---------------------------------------------------------
-- 3. AL CAMBIAR DE ESTADO
-- ---------------------------------------------------------
create or replace function public.notificar_certificado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.certificados_revision where persona_id = new.id;
  if new.certificado_estado in ('verificado', 'rechazado', 'caducado') then
    perform public.notificar(new.id, 'certificado_' || new.certificado_estado, '',
      case when new.certificado_estado = 'verificado' then 'perfil' else 'ajustes' end, 'certificado');
  end if;
  return null;
exception when others then
  raise warning 'No se pudo notificar: %', sqlerrm;
  return null;
end;
$$;

create or replace function public.proteger_campos_del_perfil()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Certificado recién verificado (por quien sea): empieza a contar otra vez
  if new.certificado_estado = 'verificado' and old.certificado_estado is distinct from 'verificado' then
    new.certificado_recordado := false;
  end if;
  if auth.uid() is null then
    return new;
  end if;
  -- El rol solo se elige una vez
  if old.rol_confirmado and new.rol is distinct from old.rol then
    raise exception 'El rol no se puede cambiar';
  end if;
  if old.rol_confirmado and not new.rol_confirmado then
    raise exception 'El rol no se puede cambiar';
  end if;
  -- El certificado solo lo marca como "verificado" o "rechazado" quien administra, y nunca el suyo;
  -- la persona solo puede ponerlo "pendiente" (al subir uno nuevo)
  if auth.uid() = old.id or not public.es_administrador() then
    if new.certificado_estado is distinct from old.certificado_estado
       and new.certificado_estado is distinct from 'pendiente' then
      raise exception 'El estado del certificado lo pone quien lo revisa';
    end if;
    new.certificado_revisado_en := old.certificado_revisado_en;
    new.certificado_recordado := old.certificado_recordado;
  end if;
  -- La fecha en que aceptó las condiciones no se borra ni se cambia
  if old.condiciones_aceptadas_en is not null then
    new.condiciones_aceptadas_en := old.condiciones_aceptadas_en;
  end if;
  new.es_ejemplo := old.es_ejemplo;
  new.fecha_registro := old.fecha_registro;
  return new;
end;
$$;


-- ---------------------------------------------------------
-- 4. CADA DÍA: medio año y un año
-- ---------------------------------------------------------
create or replace function public.revisar_caducidades()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  hoy date := (now() at time zone 'Europe/Madrid')::date;
  persona uuid;
begin
  -- Un año: caduca (el aviso lo manda notificar_certificado)
  update public.perfiles set certificado_estado = 'caducado'
  where certificado_estado = 'verificado' and certificado_revisado_en + interval '1 year' <= hoy;

  -- Medio año: se recuerda una vez
  for persona in
    update public.perfiles set certificado_recordado = true
    where certificado_estado = 'verificado' and not certificado_recordado
      and certificado_revisado_en + interval '6 months' <= hoy
    returning id
  loop
    perform public.notificar(persona, 'certificado_medio_ano', '', 'ajustes', 'certificado');
  end loop;
exception when others then
  raise warning 'Caducidades: %', sqlerrm;
end;
$$;
revoke execute on function public.revisar_caducidades() from public, anon, authenticated;

-- Todos los días a las 9:00 en Menorca (10:00 en verano)
select cron.schedule('caducidad-certificados', '0 8 * * *', 'select public.revisar_caducidades()');
