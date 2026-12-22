-- =========================================================
-- CANGUR · CONTRATACIONES Y CONFIANZA
--
-- 1. Perfiles: mayores de 18, certificado de delitos sexuales,
--    aceptar condiciones, rol al entrar con Google
-- 2. Bloqueos y denuncias
-- 3. Contrataciones (pedir canguro por la app, SIN pagos)
-- 4. Reseñas: solo si has contratado a esa canguro y el servicio ya ha terminado
-- 5. Certificados (archivos privados)
--
-- Las horas de las contrataciones son hora de Menorca (Europe/Madrid).
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. PERFILES: columnas nuevas
-- ---------------------------------------------------------
alter table public.perfiles
  add column if not exists rol_confirmado boolean not null default true,
  add column if not exists certificado_estado text,
  add column if not exists certificado_archivo text,
  add column if not exists condiciones_aceptadas_en timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'perfiles_certificado_estado_valido') then
    alter table public.perfiles add constraint perfiles_certificado_estado_valido
      check (certificado_estado in ('pendiente', 'verificado', 'rechazado'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'perfiles_mayor_de_edad') then
    alter table public.perfiles add constraint perfiles_mayor_de_edad
      check (edad is null or edad >= 18);
  end if;
end;
$$;

-- Perfil automático al crear la cuenta (ahora también con Google:
-- nombre y foto de Google; el rol se elige después en la web)
create or replace function public.crear_perfil_de_cuenta_nueva()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  datos jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  rol_elegido text := datos ->> 'rol';
  tiene_rol boolean := rol_elegido in ('canguro', 'cliente');
begin
  insert into public.perfiles (id, rol, rol_confirmado, nombre, foto, condiciones_aceptadas_en)
  values (
    new.id,
    case when tiene_rol then rol_elegido else 'cliente' end,
    coalesce(tiene_rol, false),
    left(coalesce(nullif(datos ->> 'nombre', ''), datos ->> 'full_name', datos ->> 'name', ''), 80),
    coalesce(datos ->> 'avatar_url', datos ->> 'picture'),
    case when datos ->> 'acepta_condiciones' = 'true' then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Lo que una persona NO puede cambiar de su propio perfil
-- (el panel de Supabase sí puede: ahí no hay sesión de usuario)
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
  -- El certificado solo lo puede marcar como "verificado" o "rechazado" quien lo revisa;
  -- la persona solo puede ponerlo "pendiente" (al subir uno nuevo)
  if new.certificado_estado is distinct from old.certificado_estado
     and new.certificado_estado is distinct from 'pendiente' then
    raise exception 'El estado del certificado lo pone quien lo revisa';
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

drop trigger if exists antes_de_cambiar_perfil on public.perfiles;
create trigger antes_de_cambiar_perfil
  before update on public.perfiles
  for each row execute function public.proteger_campos_del_perfil();


-- ---------------------------------------------------------
-- 2. BLOQUEOS Y DENUNCIAS
-- ---------------------------------------------------------
create table if not exists public.bloqueos (
  bloqueador_id  uuid not null references public.perfiles (id) on delete cascade,
  bloqueado_id   uuid not null references public.perfiles (id) on delete cascade,
  fecha          timestamptz not null default now(),
  primary key (bloqueador_id, bloqueado_id),
  check (bloqueador_id <> bloqueado_id)
);

alter table public.bloqueos enable row level security;

-- Las dos personas lo ven (así la bloqueada deja de ver a quien la bloqueó)
drop policy if exists "bloqueos: ver los que me afectan" on public.bloqueos;
create policy "bloqueos: ver los que me afectan" on public.bloqueos
  for select to authenticated using (auth.uid() in (bloqueador_id, bloqueado_id));

drop policy if exists "bloqueos: bloquear" on public.bloqueos;
create policy "bloqueos: bloquear" on public.bloqueos
  for insert to authenticated with check (bloqueador_id = auth.uid());

drop policy if exists "bloqueos: desbloquear" on public.bloqueos;
create policy "bloqueos: desbloquear" on public.bloqueos
  for delete to authenticated using (bloqueador_id = auth.uid());

-- ¿Alguna de las dos ha bloqueado a la otra?
create or replace function public.hay_bloqueo(persona_a uuid, persona_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bloqueos
    where (bloqueador_id = persona_a and bloqueado_id = persona_b)
       or (bloqueador_id = persona_b and bloqueado_id = persona_a)
  );
$$;

create table if not exists public.denuncias (
  id              uuid primary key default gen_random_uuid(),
  denunciante_id  uuid references public.perfiles (id) on delete set null,
  denunciado_id   uuid references public.perfiles (id) on delete set null,
  motivo          text not null check (motivo in
                    ('seguridad-ninos', 'acoso', 'perfil-falso', 'comportamiento', 'spam', 'otro')),
  detalle         text not null default '' check (char_length(detalle) <= 2000),
  fecha           timestamptz not null default now(),
  revisada        boolean not null default false,
  check (denunciante_id <> denunciado_id)
);

alter table public.denuncias enable row level security;

-- Se pueden enviar, pero solo se leen desde el panel de Supabase
drop policy if exists "denuncias: enviar" on public.denuncias;
create policy "denuncias: enviar" on public.denuncias
  for insert to authenticated with check (denunciante_id = auth.uid() and revisada = false);

-- Con bloqueo no se pueden abrir chats ni escribir mensajes
drop policy if exists "chats: crear uno mio" on public.chats;
create policy "chats: crear uno mio" on public.chats
  for insert to authenticated with check (
    auth.uid() in (participante_a, participante_b)
    and not public.hay_bloqueo(participante_a, participante_b)
  );

drop policy if exists "mensajes: escribir en mis chats" on public.mensajes;
create policy "mensajes: escribir en mis chats" on public.mensajes
  for insert to authenticated with check (
    autor_id = auth.uid()
    and exists (select 1 from public.chats c
                where c.id = chat_id
                  and auth.uid() in (c.participante_a, c.participante_b)
                  and not public.hay_bloqueo(c.participante_a, c.participante_b))
  );


-- ---------------------------------------------------------
-- 3. CONTRATACIONES
--    Una familia pide un día y unas horas; la canguro acepta o rechaza.
--    El pago (si lo hay) se acuerda fuera de la app.
--    Estados: pendiente → aceptada | rechazada | cancelada;  aceptada → cancelada
-- ---------------------------------------------------------
create table if not exists public.contrataciones (
  id               uuid primary key default gen_random_uuid(),
  familia_id       uuid not null references public.perfiles (id) on delete cascade,
  canguro_id       uuid not null references public.perfiles (id) on delete cascade,
  fecha            date not null,
  hora_inicio      time not null,
  hora_fin         time not null,             -- si es menor que hora_inicio, termina al día siguiente
  numero_ninos     int not null default 1 check (numero_ninos between 1 and 10),
  edades_ninos     text not null default '' check (char_length(edades_ninos) <= 100),
  notas            text not null default '' check (char_length(notas) <= 1000),
  estado           text not null default 'pendiente'
                     check (estado in ('pendiente', 'aceptada', 'rechazada', 'cancelada')),
  fecha_creacion   timestamptz not null default now(),
  fecha_respuesta  timestamptz,
  -- Cuándo termina el servicio, en hora de Menorca
  termina_en       timestamp generated always as (
                     fecha + hora_fin
                     + case when hora_fin <= hora_inicio then interval '1 day' else interval '0' end
                   ) stored,
  check (familia_id <> canguro_id)
);

create index if not exists contrataciones_por_familia on public.contrataciones (familia_id);
create index if not exists contrataciones_por_canguro on public.contrataciones (canguro_id);

alter table public.contrataciones enable row level security;

drop policy if exists "contrataciones: ver las mias" on public.contrataciones;
create policy "contrataciones: ver las mias" on public.contrataciones
  for select to authenticated using (auth.uid() in (familia_id, canguro_id));

drop policy if exists "contrataciones: pedir" on public.contrataciones;
create policy "contrataciones: pedir" on public.contrataciones
  for insert to authenticated with check (
    familia_id = auth.uid()
    and estado = 'pendiente'
    and fecha >= (now() at time zone 'Europe/Madrid')::date
    and exists (select 1 from public.perfiles p where p.id = familia_id and p.rol = 'cliente')
    and exists (select 1 from public.perfiles p where p.id = canguro_id and p.rol = 'canguro' and not p.es_ejemplo)
    and not public.hay_bloqueo(familia_id, canguro_id)
  );

drop policy if exists "contrataciones: responder o cancelar" on public.contrataciones;
create policy "contrataciones: responder o cancelar" on public.contrataciones
  for update to authenticated using (auth.uid() in (familia_id, canguro_id));

-- Qué cambios de estado se permiten y quién puede hacerlos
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
  -- Solo se puede cambiar el estado
  if (new.familia_id, new.canguro_id, new.fecha, new.hora_inicio, new.hora_fin,
      new.numero_ninos, new.edades_ninos, new.notas, new.fecha_creacion)
     is distinct from
     (old.familia_id, old.canguro_id, old.fecha, old.hora_inicio, old.hora_fin,
      old.numero_ninos, old.edades_ninos, old.notas, old.fecha_creacion) then
    raise exception 'Solo se puede cambiar el estado de la contratación';
  end if;

  if new.estado = old.estado then
    return new;
  end if;

  if old.estado = 'pendiente' and new.estado in ('aceptada', 'rechazada') and es_canguro and not ya_termino then
    null; -- la canguro responde
  elsif old.estado = 'pendiente' and new.estado = 'cancelada' and es_familia then
    null; -- la familia retira la petición
  elsif old.estado = 'aceptada' and new.estado = 'cancelada' and (es_canguro or es_familia) and not ya_termino then
    null; -- cualquiera de las dos cancela antes de que termine
  else
    raise exception 'Cambio de estado no permitido';
  end if;

  new.fecha_respuesta := now();
  return new;
end;
$$;

drop trigger if exists antes_de_cambiar_contratacion on public.contrataciones;
create trigger antes_de_cambiar_contratacion
  before update on public.contrataciones
  for each row execute function public.controlar_cambio_de_contratacion();


-- ---------------------------------------------------------
-- 4. RESEÑAS: solo tras una contratación aceptada que ya ha terminado
-- ---------------------------------------------------------
create or replace function public.puedo_resenar(canguro uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.contrataciones c
    where c.familia_id = auth.uid()
      and c.canguro_id = canguro
      and c.estado = 'aceptada'
      and c.termina_en <= (now() at time zone 'Europe/Madrid')
  );
$$;

drop policy if exists "resenas: escribir la mia" on public.resenas;
create policy "resenas: escribir la mia" on public.resenas
  for insert to authenticated with check (autor_id = auth.uid() and public.puedo_resenar(canguro_id));

drop policy if exists "resenas: cambiar la mia" on public.resenas;
create policy "resenas: cambiar la mia" on public.resenas
  for update to authenticated
  using (autor_id = auth.uid())
  with check (autor_id = auth.uid() and public.puedo_resenar(canguro_id));


-- ---------------------------------------------------------
-- 5. CERTIFICADOS (archivos PRIVADOS)
--    Solo la propia canguro (y quien revisa, desde el panel) puede verlos.
-- ---------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('certificados', 'certificados', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "certificados: ver el mio" on storage.objects;
create policy "certificados: ver el mio" on storage.objects
  for select to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "certificados: subir el mio" on storage.objects;
create policy "certificados: subir el mio" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'certificados' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "certificados: cambiar el mio" on storage.objects;
create policy "certificados: cambiar el mio" on storage.objects
  for update to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "certificados: borrar el mio" on storage.objects;
create policy "certificados: borrar el mio" on storage.objects
  for delete to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = auth.uid()::text);
