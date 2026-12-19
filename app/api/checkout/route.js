import { usuarioActual } from '@/lib/supabase/servidor'
import { stripe, PRODUCTOS } from '@/lib/stripe'
import { config } from '@/lib/config'

export async function POST(request) {
  const usuario = await usuarioActual()
  if (!usuario) return Response.json({ error: 'Inicia sesión para comprar' }, { status: 401 })

  // Del navegador solo se acepta QUÉ quiere comprar. El precio sale de Stripe.
  const { bono } = await request.json().catch(() => ({}))
  const producto = PRODUCTOS[bono]
  if (!producto?.precio) return Response.json({ error: 'Producto no válido' }, { status: 400 })

  try {
    const sesion = await stripe().checkout.sessions.create({
      mode: 'payment',
      customer_email: usuario.email,
      line_items: [{ price: producto.precio, quantity: 1 }],
      metadata: { alumna_id: usuario.id, producto: bono },
      success_url: `${config.urlApp}/gracias`,
      cancel_url: `${config.urlApp}/bonos`,
    })
    return Response.json({ url: sesion.url })
  } catch {
    return Response.json({ error: 'No se ha podido iniciar el pago' }, { status: 500 })
  }
}
