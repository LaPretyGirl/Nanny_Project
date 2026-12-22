-- =========================================================
-- CANGUR · ESTRUCTURA DE LA BASE DE DATOS
--
-- Tablas:   perfiles, resenas, chats, mensajes
-- Archivos: carpeta "fotos" (fotos de perfil)
--
-- Seguridad (RLS): solo las personas con sesión iniciada ven
-- los perfiles y las reseñas; cada persona solo puede cambiar
-- lo suyo y solo ve sus propios chats.
--
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. PERFILES (uno por cuenta; el email vive en auth.users)
-- ---------------------------------------------------------
create table if not exists public.perfiles (
  id               uuid primary key,             -- = id de la cuenta (auth.users)
  rol              text not null check (rol in ('canguro', 'cliente')),
  nombre           text not null default '' check (char_length(nombre) <= 80),
  edad             int check (edad between 0 and 120),
  genero           text,
  pueblo           text,
  foto             text,                          -- dirección de la foto en Storage
  descripcion      text not null default '' check (char_length(descripcion) <= 2000),
  idiomas          text[] not null default '{}',
  -- solo canguros
  experiencia_anos int check (experiencia_anos between 0 and 80),
  vehiculos        text[] not null default '{}',
  zonas            text[] not null default '{}',
  disponibilidad   text[] not null default '{}',
  tarifas          jsonb not null default '[]',   -- [{ edadMinima, edadMaxima, precioHora }]
  -- solo familias
  edades_ninos     text not null default '' check (char_length(edades_ninos) <= 200),
  -- control
  pasos_perfil     jsonb not null default '{"informacion": false, "extra": false}',
  es_ejemplo       boolean not null default false,
  fecha_registro   timestamptz not null default now()
);

alter table public.perfiles enable row level security;

drop policy if exists "perfiles: verlos con sesion" on public.perfiles;
create policy "perfiles: verlos con sesion" on public.perfiles
  for select to authenticated using (true);

drop policy if exists "perfiles: crear el mio" on public.perfiles;
create policy "perfiles: crear el mio" on public.perfiles
  for insert to authenticated with check (id = auth.uid() and es_ejemplo = false);

drop policy if exists "perfiles: cambiar el mio" on public.perfiles;
create policy "perfiles: cambiar el mio" on public.perfiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and es_ejemplo = false);


-- Al crear una cuenta se crea su perfil automáticamente,
-- con el rol y el nombre que manda la web al registrarse.
create or replace function public.crear_perfil_de_cuenta_nueva()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  rol_elegido text := new.raw_user_meta_data ->> 'rol';
begin
  if rol_elegido is null or rol_elegido not in ('canguro', 'cliente') then
    rol_elegido := 'cliente';
  end if;
  insert into public.perfiles (id, rol, nombre)
  values (new.id, rol_elegido, left(coalesce(new.raw_user_meta_data ->> 'nombre', ''), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists al_crear_cuenta_crear_perfil on auth.users;
create trigger al_crear_cuenta_crear_perfil
  after insert on auth.users
  for each row execute function public.crear_perfil_de_cuenta_nueva();


-- Al borrar una cuenta (también desde el panel de Supabase) se borra su perfil,
-- y con él sus reseñas, chats y mensajes.
create or replace function public.borrar_perfil_de_cuenta_borrada()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.perfiles where id = old.id;
  return old;
end;
$$;

drop trigger if exists al_borrar_cuenta_borrar_perfil on auth.users;
create trigger al_borrar_cuenta_borrar_perfil
  after delete on auth.users
  for each row execute function public.borrar_perfil_de_cuenta_borrada();


-- ---------------------------------------------------------
-- 2. RESEÑAS (una por familia y canguro; si repite, se actualiza)
-- ---------------------------------------------------------
create table if not exists public.resenas (
  id          uuid primary key default gen_random_uuid(),
  canguro_id  uuid not null references public.perfiles (id) on delete cascade,
  autor_id    uuid not null references public.perfiles (id) on delete cascade,
  puntuacion  int not null check (puntuacion between 1 and 5),
  texto       text not null default '' check (char_length(texto) <= 800),
  fecha       timestamptz not null default now(),
  unique (canguro_id, autor_id),
  check (canguro_id <> autor_id)
);

create index if not exists resenas_por_canguro on public.resenas (canguro_id);

alter table public.resenas enable row level security;

drop policy if exists "resenas: verlas con sesion" on public.resenas;
create policy "resenas: verlas con sesion" on public.resenas
  for select to authenticated using (true);

drop policy if exists "resenas: escribir la mia" on public.resenas;
create policy "resenas: escribir la mia" on public.resenas
  for insert to authenticated with check (
    autor_id = auth.uid()
    and exists (select 1 from public.perfiles p where p.id = canguro_id and p.rol = 'canguro')
  );

drop policy if exists "resenas: cambiar la mia" on public.resenas;
create policy "resenas: cambiar la mia" on public.resenas
  for update to authenticated using (autor_id = auth.uid()) with check (autor_id = auth.uid());

drop policy if exists "resenas: borrar la mia" on public.resenas;
create policy "resenas: borrar la mia" on public.resenas
  for delete to authenticated using (autor_id = auth.uid());


-- ---------------------------------------------------------
-- 3. CHATS (uno por pareja de personas)
--    participante_a siempre es el id "menor", así no hay chats repetidos.
-- ---------------------------------------------------------
create table if not exists public.chats (
  id              uuid primary key default gen_random_uuid(),
  participante_a  uuid not null references public.perfiles (id) on delete cascade,
  participante_b  uuid not null references public.perfiles (id) on delete cascade,
  fecha_creacion  timestamptz not null default now(),
  unique (participante_a, participante_b),
  check (participante_a < participante_b)
);

alter table public.chats enable row level security;

drop policy if exists "chats: ver los mios" on public.chats;
create policy "chats: ver los mios" on public.chats
  for select to authenticated using (auth.uid() in (participante_a, participante_b));

drop policy if exists "chats: crear uno mio" on public.chats;
create policy "chats: crear uno mio" on public.chats
  for insert to authenticated with check (auth.uid() in (participante_a, participante_b));


-- ---------------------------------------------------------
-- 4. MENSAJES
-- ---------------------------------------------------------
create table if not exists public.mensajes (
  id        bigint generated always as identity primary key,
  chat_id   uuid not null references public.chats (id) on delete cascade,
  autor_id  uuid not null references public.perfiles (id) on delete cascade,
  texto     text not null check (char_length(texto) between 1 and 1000),
  fecha     timestamptz not null default now()
);

create index if not exists mensajes_por_chat on public.mensajes (chat_id, fecha);

alter table public.mensajes enable row level security;

drop policy if exists "mensajes: ver los de mis chats" on public.mensajes;
create policy "mensajes: ver los de mis chats" on public.mensajes
  for select to authenticated using (
    exists (select 1 from public.chats c
            where c.id = chat_id and auth.uid() in (c.participante_a, c.participante_b))
  );

drop policy if exists "mensajes: escribir en mis chats" on public.mensajes;
create policy "mensajes: escribir en mis chats" on public.mensajes
  for insert to authenticated with check (
    autor_id = auth.uid()
    and exists (select 1 from public.chats c
                where c.id = chat_id and auth.uid() in (c.participante_a, c.participante_b))
  );

-- Mensajes en directo: la web se entera al momento de los mensajes nuevos
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'mensajes'
  ) then
    alter publication supabase_realtime add table public.mensajes;
  end if;
end;
$$;


-- ---------------------------------------------------------
-- 5. FOTOS DE PERFIL (Storage)
--    Carpeta pública "fotos"; cada cuenta solo escribe en fotos/<su id>/
-- ---------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Ver la mía: hace falta para poder REEMPLAZAR la foto (subir otra encima)
drop policy if exists "fotos: ver la mia" on storage.objects;
create policy "fotos: ver la mia" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "fotos: subir la mia" on storage.objects;
create policy "fotos: subir la mia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "fotos: cambiar la mia" on storage.objects;
create policy "fotos: cambiar la mia" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "fotos: borrar la mia" on storage.objects;
create policy "fotos: borrar la mia" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);


-- ---------------------------------------------------------
-- 6. ELIMINAR MI CUENTA
--    Borra el perfil (y con él sus reseñas, chats y mensajes)
--    y la cuenta. Solo puede borrarse cada uno a sí mismo.
-- ---------------------------------------------------------
create or replace function public.eliminar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Hace falta iniciar sesión';
  end if;
  delete from public.perfiles where id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.eliminar_mi_cuenta() from public, anon;
grant execute on function public.eliminar_mi_cuenta() to authenticated;
