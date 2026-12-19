import { createBrowserClient } from '@supabase/ssr'
import { config } from '@/lib/config'

export function clienteNavegador() {
  return createBrowserClient(config.supabaseUrl, config.supabaseClavePublica)
}
