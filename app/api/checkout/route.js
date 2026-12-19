import { usuarioActual } from '@/lib/supabase/servidor'
import { stripe, BONOS } from '@/lib/stripe'
import { config } from '@/lib/config'

export async function POST(request) {
  const usuario = await usuarioActual()
  if (!usuario) return Response.json({ error: 'Inicia sesión para comprar' }, { status: 401 })

  const { bono, nombre, importe } = await request.json()
  const clases = BONOS[bono]?.clases || 0
  try {
    const sesion = await stripe().checkout.sessions.create({
      mode: 'payment',
      customer_email: usuario.email,
      line_items: [{
        quantity: 1,
        price_data: { currency: 'eur', unit_amount: Math.round(Number(importe) * 100), product_data: { name: nombre } },
      }],
      metadata: { alumna_id: usuario.id, producto: bono, clases: String(clases), concepto: nombre },
      success_url: bono === 'premium' ? `${config.urlApp}/gracias?premium=1` : `${config.urlApp}/gracias`,
      cancel_url: `${config.urlApp}/bonos`,
    })
    return Response.json({ url: sesion.url })
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}
