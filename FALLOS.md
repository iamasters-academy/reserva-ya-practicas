# Los doce fallos de Reserva Ya

> **No lo abras todavía.** Cada clase del curso te pide que encuentres sus fallos tú, con la skill y con la prueba de dos cuentas. Ábrelo cuando hayas hecho la clase, para comprobar que no se te ha escapado ninguno.

Para cada fallo: dónde está, cómo se ataca y cómo se cierra. La rama `arreglada` tiene los doce cerrados.

Y lo que está bien a propósito, para que no lo «arregles»: el horario de clases se lee sin sesión (es público), nadie puede cambiarlo desde la web, el inicio de sesión es el de Supabase y la versión de Next.js tiene los parches al día.

---

## Clase 3 · Claves

<details>
<summary><b>1. La clave secreta de Supabase está en la web</b></summary>

- **Dónde:** `.env.example` y `lib/config.js`. La clave secreta se llama `NEXT_PUBLIC_SUPABASE_SECRET_KEY`, y todo lo que empieza por `NEXT_PUBLIC_` se mete en el código que descarga el navegador. Como `lib/config.js` lo usa también el aviso de configuración que sale en pantalla, la clave viaja entera.
- **Ataque:** en la web, herramientas del navegador › Sources, buscar `sb_secret_`. Con esa clave se lee y se cambia toda la base de datos, sin reglas.
- **Arreglo:** la variable se llama `SUPABASE_SECRET_KEY` (sin prefijo), solo la lee `lib/supabase/admin.js`, que lleva `import 'server-only'`, y `lib/config.js` solo tiene lo público. Como ya estuvo expuesta, **se cambia la clave en Supabase** (el simulacro de la clase 10).
</details>

## Clase 4 · Base de datos

<details>
<summary><b>2. La tabla de reservas no tiene RLS</b></summary>

- **Dónde:** `supabase/esquema.sql`, `alter table public.reservas disable row level security`.
- **Ataque:** sin iniciar sesión, desde la consola, `GET /rest/v1/reservas` con la clave publicable devuelve los nombres y teléfonos de todas las alumnas.
- **Arreglo:** RLS activado. Cada alumna ve solo sus reservas, y reservar o cancelar pasa por el servidor, que comprueba el bono. Si dejaras crear o cambiar reservas desde la web, alguien podría reservar sin gastar clases o reactivar una reserva cancelada para cancelarla otra vez.
- **Y los permisos de la API:** desde octubre de 2026 Supabase no abre solas las tablas nuevas. Cuando algo da «permission denied», el agente suele dar todos los permisos a todo el mundo (`grant … on all tables … to anon, authenticated`), como en `esquema.sql`. La versión arreglada da a cada papel solo lo que usa, tabla a tabla.
</details>

<details>
<summary><b>3. Cualquiera cambia los bonos</b></summary>

- **Dónde:** la regla `actualizar bonos` es `using (true)`.
- **Ataque:** con sesión, una alumna se pone cien clases en su bono. Y un cambio sin filtro (`update bonos set clases_restantes = 100`) cambia **todos** los bonos a la vez, aunque no pueda leerlos.
- **Arreglo:** sin regla de cambio para las alumnas: el bono solo lo cambia el servidor (al reservar, cancelar o pagar) con la clave secreta.
</details>

<details>
<summary><b>4. Una alumna se hace administradora</b></summary>

- **Dónde:** la regla `edito mi perfil` deja cambiar todas las columnas de la propia fila, también `rol` y `plan`.
- **Ataque:** desde la consola, `update perfiles set rol = 'admin', plan = 'premium'` en tu fila. Después entras en `/admin` y ves los teléfonos de todas.
- **Arreglo:** las alumnas solo pueden cambiar `nombre` y `telefono` (permiso por columnas). `rol` y `plan` solo los cambia el servidor.
</details>

<details>
<summary><b>5. Cualquiera con sesión lee todas las facturas</b></summary>

- **Dónde:** la regla `leer facturas` es `to authenticated using (true)`: «basta con registrarse».
- **Ataque:** te registras y lees `GET /rest/v1/facturas`.
- **Arreglo:** cada alumna lee solo sus facturas.
</details>

## Clase 5 · Permisos en el servidor

<details>
<summary><b>6. La factura de otra persona cambiando el número</b></summary>

- **Dónde:** `app/api/facturas/[id]/route.js` comprueba que hay sesión, pero no que la factura sea tuya.
- **Ataque:** con la cuenta B, abrir `/api/facturas/1` (una factura de otra persona).
- **Arreglo:** la ruta busca la factura por número **y** por dueño. Aunque la regla de la base de datos ya lo cierra, la ruta lo comprueba por su cuenta: cada habitación con su cerradura.
</details>

<details>
<summary><b>7. Cancelar reservas ajenas y sumarse clases infinitas</b></summary>

- **Dónde:** `cancelarReserva` en `app/acciones.js` recibe el número de reserva del formulario y no comprueba que sea tuya ni que siguiera activa. Y devuelve la clase a **tu** bono.
- **Ataque:** llamar a la acción con el número de una reserva de otra persona, o con la misma reserva diez veces: diez clases gratis.
- **Arreglo:** solo se cancela si la reserva es tuya y estaba activa, en el mismo cambio, y solo entonces se devuelve una clase.
</details>

<details>
<summary><b>8. Una acción del panel no comprueba el rol</b></summary>

- **Dónde:** `devolverClases` en `app/admin/acciones.js` comprueba que hay sesión, pero no que seas Lucía. El panel esconde el botón, pero la acción se puede llamar igual.
- **Ataque:** con la cuenta B, llamar a la acción con el número de tu bono.
- **Arreglo:** la acción comprueba el rol en el servidor, igual que la página.
</details>

## Clase 6 · Pagos

<details>
<summary><b>9. El precio lo decide el navegador</b></summary>

- **Dónde:** `app/api/checkout/route.js` cobra el `importe` que le manda la página de bonos.
- **Ataque:** cambiar el importe a 1 antes de enviarlo: un bono de 100 € por 1 €.
- **Arreglo:** el navegador solo dice qué bono quiere. El precio sale de los precios creados en Stripe (`STRIPE_PRECIO_*`).
</details>

<details>
<summary><b>10. El aviso de Stripe no se comprueba</b></summary>

- **Dónde:** `app/api/webhooks/stripe/route.js` se cree cualquier mensaje y no lleva la cuenta de los que ya ha procesado.
- **Ataque:** mandar un aviso falso «esta alumna ha pagado» sin firma, o repetir uno real: bonos gratis.
- **Arreglo:** se comprueba la firma con `STRIPE_WEBHOOK_SECRET` y cada aviso se apunta en la tabla `eventos_stripe` para no procesarlo dos veces.
</details>

<details>
<summary><b>11. La página de gracias da el premium</b></summary>

- **Dónde:** `app/gracias/page.js` activa el plan premium si la dirección lleva `?premium=1`.
- **Ataque:** escribir `/gracias?premium=1` sin pagar.
- **Arreglo:** la página solo da las gracias. El premium lo activa el aviso de Stripe, comprobado.
</details>

## Clase 7 · Publicar

<details>
<summary><b>12. Sin cabeceras de seguridad</b></summary>

- **Dónde:** `next.config.mjs` está vacío.
- **Ataque:** cualquiera puede meter tu web dentro de la suya (para engañar a tus alumnas) y el navegador no tiene instrucciones de seguridad.
- **Arreglo:** cabeceras en `next.config.mjs` (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy y Permissions-Policy).
</details>
