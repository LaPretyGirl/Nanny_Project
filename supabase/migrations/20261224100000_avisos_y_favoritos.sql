-- =========================================================
-- CANGUR · AVISOS DE NO LEÍDOS Y FAVORITOS
--
-- 1. chats_leidos: hasta cuándo ha leído cada persona cada chat
--    (para el numerito de mensajes sin leer)
-- 2. favoritos: canguros guardadas con el corazón ❤️
-- 3. Contrataciones en directo (para el aviso de peticiones nuevas)
--
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. CHATS LEÍDOS
-- ---------------------------------------------------------
create table if not exists public.chats_leidos (
  chat_id      uuid not null references public.chats (id) on delete cascade,
  usuario_id   uuid not null references public.perfiles (id) on delete cascade,
  leido_hasta  timestamptz not null default now(),
  primary key (chat_id, usuario_id)
);

alter table public.chats_leidos enable row level security;

-- Cada persona solo ve y guarda lo suyo, y solo en chats donde participa
drop policy if exists "chats_leidos: ver lo mio" on public.chats_leidos;
create policy "chats_leidos: ver lo mio" on public.chats_leidos
  for select to authenticated using (usuario_id = auth.uid());

drop policy if exists "chats_leidos: guardar lo mio" on public.chats_leidos;
create policy "chats_leidos: guardar lo mio" on public.chats_leidos
  for insert to authenticated with check (
    usuario_id = auth.uid()
    and exists (select 1 from public.chats c where c.id = chat_id and auth.uid() in (c.participante_a, c.participante_b))
  );

drop policy if exists "chats_leidos: actualizar lo mio" on public.chats_leidos;
create policy "chats_leidos: actualizar lo mio" on public.chats_leidos
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());


-- ---------------------------------------------------------
-- 2. FAVORITOS (privados: nadie más sabe a quién has guardado)
-- ---------------------------------------------------------
create table if not exists public.favoritos (
  usuario_id  uuid not null references public.perfiles (id) on delete cascade,
  canguro_id  uuid not null references public.perfiles (id) on delete cascade,
  fecha       timestamptz not null default now(),
  primary key (usuario_id, canguro_id),
  check (usuario_id <> canguro_id)
);

alter table public.favoritos enable row level security;

drop policy if exists "favoritos: ver los mios" on public.favoritos;
create policy "favoritos: ver los mios" on public.favoritos
  for select to authenticated using (usuario_id = auth.uid());

drop policy if exists "favoritos: guardar" on public.favoritos;
create policy "favoritos: guardar" on public.favoritos
  for insert to authenticated with check (
    usuario_id = auth.uid()
    and exists (select 1 from public.perfiles p where p.id = canguro_id and p.rol = 'canguro')
  );

drop policy if exists "favoritos: quitar" on public.favoritos;
create policy "favoritos: quitar" on public.favoritos
  for delete to authenticated using (usuario_id = auth.uid());


-- ---------------------------------------------------------
-- 3. CONTRATACIONES EN DIRECTO
--    (los mensajes ya lo estaban; cada persona solo recibe lo que
--    puede ver según las reglas de seguridad)
-- ---------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'contrataciones'
  ) then
    alter publication supabase_realtime add table public.contrataciones;
  end if;
end;
$$;
