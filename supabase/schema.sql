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
