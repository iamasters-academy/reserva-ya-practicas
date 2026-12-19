import Stripe from 'stripe'
import { clienteAdmin } from '@/lib/supabase/admin'
import { PRODUCTOS } from '@/lib/stripe'

// Stripe avisa aquí cuando un pago se completa. Solo se cree un aviso firmado,
// y cada aviso se procesa una sola vez.
export async function POST(request) {
  const cuerpo = await request.text()
  let evento
  try {
    evento = Stripe.webhooks.constructEvent(cuerpo, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)
  } catch {
    return new Response('Firma no válida', { status: 400 })
  }
  if (evento.type !== 'checkout.session.completed') return Response.json({ recibido: true })

  const admin = clienteAdmin()
  const { error: repetido } = await admin.from('eventos_stripe').insert({ id: evento.id })
  if (repetido) return Response.json({ recibido: true, repetido: true })

  try {
    const sesion = evento.data.object
    if (sesion.payment_status !== 'paid') return Response.json({ recibido: true })
    const { alumna_id, producto } = sesion.metadata || {}
    const datos = PRODUCTOS[producto]
    if (!alumna_id || !datos) return Response.json({ recibido: true })

    if (producto === 'premium') {
      await admin.from('perfiles').update({ plan: 'premium' }).eq('id', alumna_id)
    } else {
      const { data: bono } = await admin.from('bonos').select('id, clases_restantes').eq('alumna_id', alumna_id).single()
      await admin.from('bonos').update({ clases_restantes: bono.clases_restantes + datos.clases }).eq('id', bono.id)
    }
    const { data: perfil } = await admin.from('perfiles').select('nombre').eq('id', alumna_id).single()
    await admin.from('facturas').insert({
      alumna_id,
      nombre: perfil?.nombre || sesion.customer_email || 'Alumna',
      concepto: datos.concepto,
      importe: (sesion.amount_total || 0) / 100,
    })
    return Response.json({ recibido: true })
  } catch {
    // si algo falla, se borra la marca para que Stripe lo reintente
    await admin.from('eventos_stripe').delete().eq('id', evento.id)
    return new Response('Error al procesar el aviso', { status: 500 })
  }
}
