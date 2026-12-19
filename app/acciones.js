'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { exigirUsuario } from '@/lib/permisos'
import { clienteAdmin } from '@/lib/supabase/admin'

// Suma (o resta) clases a un bono sin pisar un cambio que haya llegado a la vez
async function cambiaClases(admin, alumnaId, cuantas) {
  for (let intento = 0; intento < 3; intento++) {
    const { data: bono } = await admin.from('bonos').select('id, clases_restantes').eq('alumna_id', alumnaId).single()
    if (!bono || bono.clases_restantes + cuantas < 0) return false
    const { data } = await admin.from('bonos')
      .update({ clases_restantes: bono.clases_restantes + cuantas })
      .eq('id', bono.id).eq('clases_restantes', bono.clases_restantes)
      .select('id')
    if (data?.length) return true
  }
  return false
}

export async function reservar(formData) {
  const usuario = await exigirUsuario()
  const admin = clienteAdmin()
  const claseId = Number(formData.get('clase_id'))
  const { data: clase } = await admin.from('clases').select('id').eq('id', claseId).single()
  if (!clase) redirect('/')

  if (!(await cambiaClases(admin, usuario.id, -1))) redirect('/bonos?sin-clases=1')
  const { data: perfil } = await admin.from('perfiles').select('nombre, telefono').eq('id', usuario.id).single()
  await admin.from('reservas').insert({
    clase_id: clase.id,
    alumna_id: usuario.id,
    nombre: perfil?.nombre || usuario.email,
    telefono: perfil?.telefono || '',
  })
  redirect('/mis-reservas')
}

export async function cancelarReserva(formData) {
  const usuario = await exigirUsuario()
  const admin = clienteAdmin()
  const id = Number(formData.get('reserva_id'))

  // Solo si es tuya y seguía activa, en el mismo cambio: repetirlo no hace nada
  const { data: cancelada } = await admin.from('reservas')
    .update({ estado: 'cancelada' })
    .eq('id', id).eq('alumna_id', usuario.id).eq('estado', 'activa')
    .select('id')
  if (cancelada?.length === 1) await cambiaClases(admin, usuario.id, 1)
  revalidatePath('/mis-reservas')
}
