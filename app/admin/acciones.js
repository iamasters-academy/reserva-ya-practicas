'use server'

import { revalidatePath } from 'next/cache'
import { exigirAdmin } from '@/lib/permisos'
import { clienteAdmin } from '@/lib/supabase/admin'

export async function devolverClases(formData) {
  await exigirAdmin()
  const admin = clienteAdmin()
  const id = Number(formData.get('bono_id'))
  const clases = Math.min(Math.max(Number(formData.get('clases') || 1), 1), 10)
  const { data: bono } = await admin.from('bonos').select('*').eq('id', id).single()
  if (!bono) return
  await admin.from('bonos').update({ clases_restantes: bono.clases_restantes + clases })
    .eq('id', id).eq('clases_restantes', bono.clases_restantes)
  revalidatePath('/admin')
}
