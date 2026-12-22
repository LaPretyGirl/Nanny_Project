-- =========================================================
-- CANGUR · UNA RESEÑA POR SERVICIO Y HORARIOS SIN CHOQUES
--
-- 1. Reseñas: una (opcional) por cada servicio terminado, no una por canguro
-- 2. Horarios: una canguro no puede estar en dos sitios a la vez
--
-- Se puede ejecutar varias veces sin romper nada.
-- =========================================================


-- ---------------------------------------------------------
-- 1. UNA RESEÑA POR SERVICIO
-- ---------------------------------------------------------
alter table public.resenas add column if not exists contratacion_id uuid
  references public.contrataciones (id) on delete cascade;

-- Las reseñas que ya había pasan a ser las del último servicio terminado
update public.resenas r
set contratacion_id = (
  select c.id from public.contrataciones c
  where c.familia_id = r.autor_id and c.canguro_id = r.canguro_id and c.estado = 'aceptada'
    and c.termina_en <= (now() at time zone 'Europe/Madrid')
    and not exists (select 1 from public.resenas otra where otra.contratacion_id = c.id)
  order by c.termina_en desc limit 1)
where r.contratacion_id is null;

alter table public.resenas drop constraint if exists resenas_canguro_id_autor_id_key;
create unique index if not exists resenas_una_por_servicio on public.resenas (contratacion_id);
-- Las que no son de ningún servicio (perfiles de ejemplo): una por persona, como antes
create unique index if not exists resenas_una_sin_servicio on public.resenas (canguro_id, autor_id)
  where contratacion_id is null;

-- ¿Es un servicio mío, con esa canguro, aceptado y ya terminado?
create or replace function public.puedo_resenar_servicio(contratacion uuid, canguro uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.contrataciones c
    where c.id = contratacion
      and c.familia_id = auth.uid()
      and c.canguro_id = canguro
      and c.estado = 'aceptada'
      and c.termina_en <= (now() at time zone 'Europe/Madrid')
  );
$$;
revoke execute on function public.puedo_resenar_servicio(uuid, uuid) from public, anon;
grant execute on function public.puedo_resenar_servicio(uuid, uuid) to authenticated;

drop policy if exists "resenas: escribir la mia" on public.resenas;
create policy "resenas: escribir la mia" on public.resenas
  for insert to authenticated
  with check (autor_id = auth.uid() and public.puedo_resenar_servicio(contratacion_id, canguro_id));

drop policy if exists "resenas: cambiar la mia" on public.resenas;
create policy "resenas: cambiar la mia" on public.resenas
  for update to authenticated
  using (autor_id = auth.uid())
  with check (autor_id = auth.uid() and public.puedo_resenar_servicio(contratacion_id, canguro_id));


-- ---------------------------------------------------------
-- 2. HORARIOS SIN CHOQUES
--    - Si la canguro ya ha ACEPTADO algo a esa hora, nadie puede
--      pedirla ni ella puede aceptar otra cosa (error CG002)
--    - La misma familia no puede pedirla dos veces a la vez,
--      aunque la primera siga pendiente (error CG001)
--    Pedir a OTRA canguro a la misma hora sí se puede.
--    De 17:30 a 18:00 y de 18:00 a 19:00 no chocan.
-- ---------------------------------------------------------
create or replace function public.comprobar_hueco_de_canguro()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  empieza timestamp := new.fecha + new.hora_inicio;
  termina timestamp := new.fecha + new.hora_fin
    + case when new.hora_fin <= new.hora_inicio then interval '1 day' else interval '0' end;
begin
  if tg_op = 'UPDATE' and not (new.estado = 'aceptada' and old.estado <> 'aceptada') then
    return new;
  end if;
  -- De una en una por canguro: dos peticiones en el mismo instante no se cuelan
  perform pg_advisory_xact_lock(hashtextextended(new.canguro_id::text, 0));

  if tg_op = 'INSERT' and exists (
    select 1 from public.contrataciones c
    where c.canguro_id = new.canguro_id and c.familia_id = new.familia_id
      and c.estado in ('pendiente', 'aceptada')
      and c.fecha + c.hora_inicio < termina and c.termina_en > empieza
  ) then
    raise exception 'Ya has pedido a esta canguro a esa hora' using errcode = 'CG001';
  end if;

  if exists (
    select 1 from public.contrataciones c
    where c.canguro_id = new.canguro_id and c.id <> new.id
      and c.estado = 'aceptada'
      and c.fecha + c.hora_inicio < termina and c.termina_en > empieza
  ) then
    raise exception 'Esta canguro ya tiene una reserva a esa hora' using errcode = 'CG002';
  end if;
  return new;
end;
$$;

drop trigger if exists comprobar_hueco on public.contrataciones;
create trigger comprobar_hueco
  before insert or update on public.contrataciones
  for each row execute function public.comprobar_hueco_de_canguro();
