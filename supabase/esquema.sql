-- ============================================================================
-- Reserva Ya · app de prácticas del curso «Blinda lo que construyes con IA»
-- ESTA BASE DE DATOS ES VULNERABLE A PROPÓSITO. Úsala solo en un proyecto de
-- Supabase de prácticas, con datos inventados. Nunca con clientes reales.
--
-- Cómo se usa: Supabase › SQL Editor › pega este archivo entero › Run.
-- Después, pega y ejecuta datos-de-ejemplo.sql.
-- ============================================================================

-- Perfil de cada alumna (una fila por usuario de Supabase Auth)
create table if not exists public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '',
  telefono   text not null default '',
  plan       text not null default 'basico',      -- 'basico' o 'premium'
  rol        text not null default 'alumna',      -- 'alumna' o 'admin'
  creado     timestamptz not null default now()
);

-- Horario de clases del estudio (público a propósito: cualquiera puede verlo)
create table if not exists public.clases (
  id         bigint generated always as identity primary key,
  nombre     text not null,
  profesora  text not null,
  empieza    timestamptz not null,
  plazas     int not null default 12
);

-- Reservas. alumna_id es nulo en las reservas que Lucía apunta a mano por teléfono.
create table if not exists public.reservas (
  id         bigint generated always as identity primary key,
  clase_id   bigint not null references public.clases (id) on delete cascade,
  alumna_id  uuid references public.perfiles (id) on delete set null,
  nombre     text not null,
  telefono   text not null,
  estado     text not null default 'activa',       -- 'activa' o 'cancelada'
  creada     timestamptz not null default now()
);

-- Bonos de clases
create table if not exists public.bonos (
  id               bigint generated always as identity primary key,
  alumna_id        uuid not null references public.perfiles (id) on delete cascade,
  clases_restantes int not null default 0,
  creado           timestamptz not null default now()
);

-- Facturas (numeradas: 1, 2, 3…)
create table if not exists public.facturas (
  id         bigint generated always as identity primary key,
  alumna_id  uuid references public.perfiles (id) on delete set null,
  nombre     text not null,
  concepto   text not null,
  importe    numeric(10, 2) not null,
  creada     timestamptz not null default now()
);

-- Al registrarse, se crea el perfil y un bono vacío
create or replace function public.al_registrarse()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, nombre) values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', ''));
  insert into public.bonos (alumna_id, clases_restantes) values (new.id, 0);
  return new;
end $$;

drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.al_registrarse();

-- ============================================================================
-- Reglas de acceso (RLS): cada alumna ve lo suyo; lo que cuesta clases o dinero
-- lo cambia solo el servidor, con la clave secreta.
-- ============================================================================

-- Avisos de Stripe ya procesados (para no sumar un bono dos veces)
create table if not exists public.eventos_stripe (
  id        text primary key,
  recibido  timestamptz not null default now()
);
alter table public.eventos_stripe enable row level security;   -- sin reglas: solo el servidor

-- Permisos de la API: solo lo que hace falta, tabla a tabla.
-- (Desde octubre de 2026 Supabase no expone solas las tablas nuevas.)
revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select on public.clases to anon, authenticated;
grant select on public.reservas, public.bonos, public.facturas, public.perfiles to authenticated;
grant update (nombre, telefono) on public.perfiles to authenticated;

-- clases: el horario lo ve todo el mundo; nadie lo cambia desde la web
alter table public.clases enable row level security;
drop policy if exists "horario publico" on public.clases;
create policy "horario publico" on public.clases for select using (true);

-- reservas: cada alumna ve las suyas. Reservar y cancelar lo hace el servidor.
alter table public.reservas enable row level security;
drop policy if exists "veo mis reservas" on public.reservas;
create policy "veo mis reservas" on public.reservas for select to authenticated using (alumna_id = auth.uid());

-- bonos: cada alumna ve el suyo. Solo el servidor suma o resta clases.
alter table public.bonos enable row level security;
drop policy if exists "veo mi bono" on public.bonos;
create policy "veo mi bono" on public.bonos for select to authenticated using (alumna_id = auth.uid());
drop policy if exists "actualizar bonos" on public.bonos;

-- perfiles: cada alumna ve el suyo y solo puede cambiar su nombre y su teléfono
alter table public.perfiles enable row level security;
drop policy if exists "veo mi perfil" on public.perfiles;
create policy "veo mi perfil" on public.perfiles for select to authenticated using (id = auth.uid());
drop policy if exists "edito mi perfil" on public.perfiles;
create policy "edito mi perfil" on public.perfiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- facturas: cada alumna ve las suyas
alter table public.facturas enable row level security;
drop policy if exists "leer facturas" on public.facturas;
drop policy if exists "veo mis facturas" on public.facturas;
create policy "veo mis facturas" on public.facturas for select to authenticated using (alumna_id = auth.uid());
