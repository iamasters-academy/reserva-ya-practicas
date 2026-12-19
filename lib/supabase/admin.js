import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Cliente con todos los permisos (se salta las reglas de RLS). Solo en el servidor:
// si algún componente del navegador lo importa, la compilación falla.
export function clienteAdmin() {
  if (!process.env.SUPABASE_SECRET_KEY) throw new Error('Falta SUPABASE_SECRET_KEY en .env.local')
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
