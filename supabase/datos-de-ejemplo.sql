-- Datos INVENTADOS para la app de prácticas. Ninguna persona es real y los
-- teléfonos son del rango 600 000 0xx, que no se asigna a nadie.
-- Ejecútalo después de esquema.sql.

insert into public.clases (nombre, profesora, empieza, plazas) values
  ('Hatha suave',        'Lucía', date_trunc('day', now()) + interval '1 day 09:00', 12),
  ('Vinyasa',            'Lucía', date_trunc('day', now()) + interval '1 day 19:00', 14),
  ('Yoga para espalda',  'Marta', date_trunc('day', now()) + interval '2 day 10:30', 10),
  ('Yin y meditación',   'Lucía', date_trunc('day', now()) + interval '3 day 20:00', 12),
  ('Vinyasa',            'Marta', date_trunc('day', now()) + interval '4 day 08:00', 14);

-- Reservas que Lucía apuntó por teléfono (sin cuenta en la app)
insert into public.reservas (clase_id, nombre, telefono)
select c.id, r.nombre, r.telefono
from (values
  ('Hatha suave',       'Ana Ruiz (inventada)',     '600 000 011'),
  ('Hatha suave',       'Carmen Gil (inventada)',   '600 000 012'),
  ('Vinyasa',           'Rosa Martín (inventada)',  '600 000 013'),
  ('Yoga para espalda', 'Pilar Sanz (inventada)',   '600 000 014'),
  ('Yin y meditación',  'Elena Vidal (inventada)',  '600 000 015')
) as r (clase, nombre, telefono)
join lateral (select id from public.clases where nombre = r.clase order by empieza limit 1) c on true;

-- Facturas de ventas en el estudio (sin cuenta en la app)
insert into public.facturas (nombre, concepto, importe) values
  ('Ana Ruiz (inventada)',    'Bono 10 clases', 100.00),
  ('Carmen Gil (inventada)',  'Bono 5 clases',   55.00),
  ('Rosa Martín (inventada)', 'Bono 10 clases', 100.00);
