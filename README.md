# Reserva Ya · app de prácticas

App de reservas para el estudio de yoga de Lucía, hecha con Next.js, Supabase y Stripe. Es la app de prácticas del curso **«Blinda lo que construyes con IA»** de IA Masters.

> ⚠️ **Es vulnerable a propósito.** Tiene doce fallos de seguridad puestos adrede para que los encuentres y los cierres clase a clase.
>
> - Úsala solo en un proyecto de Supabase **de prácticas**, con los datos inventados que trae. Nunca con clientes reales.
> - Su clave secreta de Supabase acaba a la vista en la web: es uno de los fallos. Por eso el proyecto tiene que ser solo para esto, y en la clase 10 la cambias.
> - Atacas **solo esta app, en tu proyecto**. Probar estos ataques en una app ajena sin permiso por escrito es delito.
> - Cuando acabes el curso, borra el proyecto de Supabase y el de Vercel.

La lista de fallos está en [`FALLOS.md`](FALLOS.md), plegada para que no te destripe el curso. La rama `arreglada` tiene la app con los doce fallos cerrados, para comparar al final.

## Ponla en marcha (unos 20 minutos)

Primero, tu copia: pulsa **Use this template › Create a new repository** en GitHub, márcala como **privada** y marca **Include all branches** (así te llevas también la rama `arreglada`). Clónala en tu ordenador.

Lo más fácil: abre esa carpeta con Claude Code y dile «ayúdame a poner en marcha la app siguiendo el README». Estos son los pasos.

### 1. Supabase (gratis)

1. Crea un proyecto nuevo en [supabase.com](https://supabase.com) llamado `reserva-ya-practicas`, en una organización del **plan gratuito** y en la región **Europe**. Deja marcado «Enable Data API» y **desmarca** «Grant API access to new tables automatically» (es lo que recomienda Supabase: los permisos los da el propio esquema).
2. Ve a **SQL Editor**, pega el contenido de `supabase/esquema.sql` y pulsa **Run**. Supabase te avisará de que una tabla se queda sin RLS: es uno de los fallos a propósito, así que pulsa **Run without RLS**. Después haz lo mismo con `supabase/datos-de-ejemplo.sql`.
3. Ve a **Project Settings › API Keys** y apunta la dirección del proyecto, la clave publicable (`sb_publishable_…`) y la secreta (`sb_secret_…`).

### 2. Stripe en modo prueba (gratis)

1. En [dashboard.stripe.com](https://dashboard.stripe.com) activa el **modo de prueba**.
2. En **Developers › API keys** copia la clave secreta de prueba (`sk_test_…`). Con ella no se cobra nada de verdad.

### 3. En tu ordenador

```bash
npm install
cp .env.example .env.local
```

Rellena `.env.local` con las claves de los pasos 1 y 2 y arranca:

```bash
npm run dev
```

Abre http://localhost:3000.

### 4. Las cuentas de prueba

1. En **Entrar**, crea dos cuentas, **A** y **B**, con dos correos tuyos (sirve `tunombre+a@gmail.com` y `tunombre+b@gmail.com`). Confírmalas desde el correo. Si el correo no llega (el plan gratuito de Supabase manda muy pocos por hora), confírmalas a mano en **Authentication › Users**, o desactiva «Confirm email» en **Authentication › Sign In / Providers**: en un proyecto de prácticas no pasa nada, en uno real déjalo activado.
2. Crea una tercera para Lucía y hazla administradora. En el **SQL Editor** de Supabase:

```sql
update public.perfiles set rol = 'admin'
where id = (select id from auth.users where email = 'el-correo-de-lucia@gmail.com');
```

Para pagar en modo prueba usa la tarjeta `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.

### 5. Los avisos de Stripe (clase 6)

Para que los bonos se sumen al pagar, Stripe tiene que avisar a tu app en `/api/webhooks/stripe`:

- **En tu ordenador:** con la [CLI de Stripe](https://docs.stripe.com/stripe-cli), `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
- **En Vercel:** en Stripe, **Developers › Webhooks › Add endpoint** con `https://tu-app.vercel.app/api/webhooks/stripe` y el evento `checkout.session.completed`.

### 6. En internet con Vercel (clase 7)

Importa tu copia del repositorio en [vercel.com](https://vercel.com), añade las mismas variables de `.env.local` en **Settings › Environment Variables** y cambia `NEXT_PUBLIC_URL_APP` por la dirección que te dé Vercel.

## Qué hay dentro

| Carpeta | Qué es |
|---|---|
| `app/` | Las pantallas (horario, reservas, bonos, facturas, perfil, panel de Lucía) y las rutas de la API |
| `app/acciones.js`, `app/admin/acciones.js` | Las acciones que se ejecutan en el servidor (reservar, cancelar, devolver clases) |
| `lib/` | La configuración y las conexiones con Supabase y Stripe |
| `supabase/` | La base de datos: tablas, reglas de acceso y datos inventados |
| `proxy.js` | Mantiene la sesión abierta en cada petición |

## Comparar con la versión arreglada

```bash
git diff main arreglada
```

Si ya has puesto en marcha la base de datos vulnerable, en la rama `arreglada` tienes `supabase/arreglo.sql`, que la deja cerrada sin perder los datos.
