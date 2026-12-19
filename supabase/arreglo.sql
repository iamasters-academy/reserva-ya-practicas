-- ============================================================================
-- Reserva Ya · arreglo de la base de datos
-- Si ya ejecutaste el esquema vulnerable, pega este archivo en el SQL Editor y
-- pulsa Run. Cierra los fallos 2 a 5 sin borrar datos. Se puede repetir.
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
