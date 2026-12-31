-- Life RPG · esquema de base de datos (pégalo en Supabase → SQL Editor → Run)

-- Partidas: cada jugador solo ve y toca las suyas
create table if not exists public.saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Mi partida',
  mode text not null,
  content jsonb not null,           -- mundo, misiones, jefes, niveles… (el "contenido" de la partida)
  docs jsonb not null default '{}', -- progreso: misiones hechas, pasos, pruebas, hábitos, finanzas…
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
drop policy if exists "saves_own" on public.saves;
create policy "saves_own" on public.saves for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create index if not exists saves_user_idx on public.saves(user_id, updated_at desc);

-- Uso del Maestro (límite diario por jugador)
create table if not exists public.maestro_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.maestro_usage enable row level security;
drop policy if exists "usage_read_own" on public.maestro_usage;
create policy "usage_read_own" on public.maestro_usage for select using (user_id = auth.uid());

-- Suma 1 al uso de hoy del jugador que llama y devuelve el total
create or replace function public.bump_maestro() returns int
language plpgsql security definer set search_path = public as $$
declare total int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  insert into maestro_usage(user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = maestro_usage.n + 1
  returning n into total;
  return total;
end $$;
revoke all on function public.bump_maestro() from public;
grant execute on function public.bump_maestro() to authenticated;

-- Permisos de la web (los proyectos nuevos de Supabase no los dan por defecto)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.saves to authenticated;
grant select on public.maestro_usage to authenticated;

-- Eventos de uso (retención). Cada jugador solo puede añadir los suyos; nadie los lee desde la web.
create table if not exists public.events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) <= 40),
  props jsonb not null default '{}',
  at timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "events_insert_own" on public.events;
create policy "events_insert_own" on public.events for insert to authenticated with check (user_id = auth.uid());
create index if not exists events_user_at_idx on public.events(user_id, at);
grant insert on public.events to authenticated;

-- Consultas útiles (ejecútalas en el SQL Editor):
-- Jugadores activos por día:   select date(at) d, count(distinct user_id) from events where name='visit' group by 1 order by 1 desc;
-- Retención a 7 días: de los que entraron por primera vez hace 7–14 días, cuántos volvieron después del día 1:
-- with f as (select user_id, min(at) first from events group by 1)
-- select count(*) filter (where exists (select 1 from events e where e.user_id=f.user_id and e.at > f.first + interval '1 day')) * 100.0 / nullif(count(*),0) as pct
-- from f where first between now() - interval '14 days' and now() - interval '7 days';

-- Guardado atómico por claves (evita que dos dispositivos se pisen). La web lo usa si existe.
drop function if exists public.patch_save(uuid, jsonb, text[]);
create or replace function public.patch_save(p_id uuid, p_set jsonb, p_del text[])
returns int language plpgsql security invoker set search_path = '' as $$
declare n int;
begin
  update public.saves
     set docs = (docs || p_set) - p_del, updated_at = now()
   where id = p_id and user_id = auth.uid();
  get diagnostics n = row_count;
  return n;  -- 0 = la partida ya no existe
end $$;
revoke all on function public.patch_save(uuid, jsonb, text[]) from public, anon;
grant execute on function public.patch_save(uuid, jsonb, text[]) to authenticated;

-- Tope global diario del Maestro: se reserva junto al cupo personal en una sola función,
-- y no hay ninguna función pública que permita sumar al contador global por separado.
create table if not exists public.maestro_global (day date primary key default current_date, n int not null default 0);
alter table public.maestro_global enable row level security;
drop function if exists public.bump_maestro_global();
create or replace function public.reserve_maestro(p_global_limit int) returns int
language plpgsql security definer set search_path = public as $$
declare mine int; total int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select n into total from maestro_global where day = current_date;
  if coalesce(total, 0) >= greatest(p_global_limit, 1) then raise exception 'global_limit'; end if;
  insert into maestro_usage(user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = maestro_usage.n + 1 returning n into mine;
  insert into maestro_global(day, n) values (current_date, 1)
  on conflict (day) do update set n = maestro_global.n + 1;
  return mine;
end $$;
revoke all on function public.reserve_maestro(int) from public;
grant execute on function public.reserve_maestro(int) to authenticated;

-- Límites de tamaño para que nadie llene la base de datos.
alter table public.saves drop constraint if exists saves_docs_size;
alter table public.saves add constraint saves_docs_size check (pg_column_size(docs) < 2000000) not valid;
alter table public.saves drop constraint if exists saves_content_size;
alter table public.saves add constraint saves_content_size check (pg_column_size(content) < 1000000) not valid;
alter table public.events drop constraint if exists events_props_size;
alter table public.events add constraint events_props_size check (pg_column_size(props) < 2000) not valid;

-- Suscripciones (las escribe solo el webhook de Stripe con la clave de servicio; cada jugador lee la suya).
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists "subs_read_own" on public.subscriptions;
create policy "subs_read_own" on public.subscriptions for select to authenticated using (user_id = auth.uid());
grant select on public.subscriptions to authenticated;
