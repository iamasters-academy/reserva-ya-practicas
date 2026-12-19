import 'server-only'
import { redirect } from 'next/navigation'
import { usuarioActual } from '@/lib/supabase/servidor'
import { clienteAdmin } from '@/lib/supabase/admin'

// Quién eres lo dice la sesión, nunca el formulario
export async function exigirUsuario() {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  return usuario
}

// El rol se lee en el servidor, de una columna que las alumnas no pueden cambiar.
// Si algo falla al comprobarlo, la respuesta es no.
export async function esAdmin(usuario) {
  try {
    const { data } = await clienteAdmin().from('perfiles').select('rol').eq('id', usuario.id).single()
    return data?.rol === 'admin'
  } catch {
    return false
  }
}

export async function exigirAdmin() {
  const usuario = await exigirUsuario()
  if (!(await esAdmin(usuario))) throw new Error('Esta acción es solo para Lucía')
  return usuario
}
