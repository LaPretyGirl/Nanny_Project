-- =========================================================
-- CANGUR · REVISAR CERTIFICADOS DESDE LA WEB
--
-- Quien administra Cangur ve en Ajustes los certificados pendientes,
-- los comprueba y decide. En ese momento el archivo se BORRA: solo
-- queda si es válido y qué día se revisó.
--
-- Para hacerte administradora, ver supabase/README.md.
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. QUIÉN ADMINISTRA
--    Sin ninguna regla de acceso: la lista solo se ve y se cambia
--    desde el panel de Supabase, nunca desde la web.
-- ---------------------------------------------------------
create table if not exists public.administradores (
  usuario_id  uuid primary key references auth.users (id) on delete cascade
);
alter table public.administradores enable row level security;

create or replace function public.es_administrador()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.administradores a where a.usuario_id = auth.uid());
$$;
revoke execute on function public.es_administrador() from public, anon;
grant execute on function public.es_administrador() to authenticated;


-- ---------------------------------------------------------
-- 2. LOS ARCHIVOS: quien administra puede verlos y borrarlos
-- ---------------------------------------------------------
drop policy if exists "certificados: revisar" on storage.objects;
create policy "certificados: revisar" on storage.objects
  for select to authenticated
  using (bucket_id = 'certificados' and public.es_administrador());

drop policy if exists "certificados: borrar al revisar" on storage.objects;
create policy "certificados: borrar al revisar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'certificados' and public.es_administrador());


-- ---------------------------------------------------------
-- 3. LA DECISIÓN
-- ---------------------------------------------------------
alter table public.perfiles add column if not exists certificado_revisado_en date;

create or replace function public.proteger_campos_del_perfil()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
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

-- Apunta la decisión. Solo funciona si el archivo YA se ha borrado:
-- así nunca queda guardado un certificado revisado.
create or replace function public.revisar_certificado(persona uuid, es_valido boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.es_administrador() then
    raise exception 'Solo quien administra puede revisar certificados';
  end if;
  if persona = auth.uid() then
    raise exception 'No puedes revisar tu propio certificado';
  end if;
  if exists (
    select 1 from storage.objects o
    where o.bucket_id = 'certificados' and (storage.foldername(o.name))[1] = persona::text
  ) then
    raise exception 'Primero hay que borrar el archivo';
  end if;

  update public.perfiles
  set certificado_estado = case when es_valido then 'verificado' else 'rechazado' end,
      certificado_archivo = null,
      certificado_revisado_en = (now() at time zone 'Europe/Madrid')::date
  where id = persona and certificado_estado = 'pendiente';
  if not found then
    raise exception 'Este certificado ya no está pendiente';
  end if;
end;
$$;
revoke execute on function public.revisar_certificado(uuid, boolean) from public, anon;
grant execute on function public.revisar_certificado(uuid, boolean) to authenticated;
