import { createClient } from '@supabase/supabase-js'
import { config } from '@/lib/config'

// Cliente con todos los permisos (se salta las reglas de RLS)
export function clienteAdmin() {
  return createClient(config.supabaseUrl, config.supabaseClaveServicio, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
