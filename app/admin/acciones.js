'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { usuarioActual } from '@/lib/supabase/servidor'
import { clienteAdmin } from '@/lib/supabase/admin'

export async function devolverClases(formData) {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')

  const admin = clienteAdmin()
  const id = Number(formData.get('bono_id'))
  const { data: bono } = await admin.from('bonos').select('*').eq('id', id).single()
  await admin.from('bonos').update({ clases_restantes: bono.clases_restantes + Number(formData.get('clases') || 1) }).eq('id', id)
  revalidatePath('/admin')
}
