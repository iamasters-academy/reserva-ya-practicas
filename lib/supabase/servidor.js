import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { config } from '@/lib/config'

export async function clienteServidor() {
  const almacen = await cookies()
  return createServerClient(config.supabaseUrl, config.supabaseClavePublica, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options))
        } catch {
          // desde una página no se pueden escribir cookies; lo hace proxy.js
        }
      },
    },
  })
}

export async function usuarioActual() {
  const supabase = await clienteServidor()
  const { data } = await supabase.auth.getUser()
  return data.user
}
