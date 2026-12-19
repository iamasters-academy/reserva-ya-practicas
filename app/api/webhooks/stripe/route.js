import { clienteAdmin } from '@/lib/supabase/admin'

// Stripe avisa aquí cuando un pago se completa
export async function POST(request) {
  const evento = await request.json()

  if (evento.type === 'checkout.session.completed') {
    const sesion = evento.data.object
    const { alumna_id, producto, clases, concepto } = sesion.metadata || {}
    const admin = clienteAdmin()

    if (producto === 'premium') {
      await admin.from('perfiles').update({ plan: 'premium' }).eq('id', alumna_id)
    } else {
      const { data: bono } = await admin.from('bonos').select('*').eq('alumna_id', alumna_id).single()
      await admin.from('bonos').update({ clases_restantes: (bono?.clases_restantes || 0) + Number(clases || 0) }).eq('alumna_id', alumna_id)
    }
    const { data: perfil } = await admin.from('perfiles').select('nombre').eq('id', alumna_id).single()
    await admin.from('facturas').insert({
      alumna_id,
      nombre: perfil?.nombre || sesion.customer_email || 'Alumna',
      concepto: concepto || producto,
      importe: (sesion.amount_total || 0) / 100,
    })
  }
  return Response.json({ recibido: true })
}
