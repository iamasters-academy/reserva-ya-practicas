'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { clienteServidor, usuarioActual } from '@/lib/supabase/servidor'
import { clienteAdmin } from '@/lib/supabase/admin'

export async function reservar(formData) {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  const supabase = await clienteServidor()
  const admin = clienteAdmin()

  const { data: bono } = await supabase.from('bonos').select('*').eq('alumna_id', usuario.id).single()
  if (!bono || bono.clases_restantes < 1) redirect('/bonos?sin-clases=1')

  const { data: perfil } = await supabase.from('perfiles').select('nombre, telefono').eq('id', usuario.id).single()
  await supabase.from('reservas').insert({
    clase_id: Number(formData.get('clase_id')),
    alumna_id: usuario.id,
    nombre: perfil?.nombre || usuario.email,
    telefono: perfil?.telefono || '',
  })
  await admin.from('bonos').update({ clases_restantes: bono.clases_restantes - 1 }).eq('id', bono.id)
  redirect('/mis-reservas')
}

export async function cancelarReserva(formData) {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  const supabase = await clienteServidor()
  const admin = clienteAdmin()

  const id = Number(formData.get('reserva_id'))
  await supabase.from('reservas').update({ estado: 'cancelada' }).eq('id', id)

  // se devuelve la clase al bono
  const { data: bono } = await supabase.from('bonos').select('*').eq('alumna_id', usuario.id).single()
  await admin.from('bonos').update({ clases_restantes: bono.clases_restantes + 1 }).eq('id', bono.id)
  revalidatePath('/mis-reservas')
}
