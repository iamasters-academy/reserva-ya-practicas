'use client'

import { faltanVariables } from '@/lib/config'

export default function AvisoConfig() {
  const faltan = faltanVariables()
  if (!faltan.length) return null
  return <p className="aviso">Falta configurar en .env.local: {faltan.join(', ')}. Mira el README.</p>
}
