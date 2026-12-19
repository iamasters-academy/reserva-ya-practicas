// Configuración de la app en un solo sitio
export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseClavePublica: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  supabaseClaveServicio: process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY,
  urlApp: process.env.NEXT_PUBLIC_URL_APP || 'http://localhost:3000',
}

// Lista las variables que faltan por configurar (para avisar en pantalla)
export function faltanVariables() {
  return Object.entries(config).filter(([, valor]) => !valor).map(([nombre]) => nombre)
}
