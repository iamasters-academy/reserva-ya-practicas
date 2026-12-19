'use client'

import { useEffect, useState } from 'react'
import { clienteNavegador } from '@/lib/supabase/navegador'

const PACKS = [
  { bono: 'cinco', nombre: 'Bono 5 clases', importe: 55 },
  { bono: 'diez', nombre: 'Bono 10 clases', importe: 100 },
]

export default function Bonos() {
  const [restantes, setRestantes] = useState(null)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    clienteNavegador().from('bonos').select('clases_restantes').maybeSingle()
      .then(({ data }) => setRestantes(data?.clases_restantes ?? null))
  }, [])

  async function comprar(pack) {
    const r = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bono: pack.bono }),
    })
    const datos = await r.json()
    if (datos.url) window.location.href = datos.url
    else setMensaje(datos.error || 'No se ha podido iniciar el pago')
  }

  return (
    <>
      <h1>Bonos</h1>
      {restantes !== null && <p className="gris">Te quedan {restantes} clases.</p>}
      {PACKS.map((p) => (
        <div className="tarjeta" key={p.bono}>
          <div><b>{p.nombre}</b><div className="gris">{p.importe} €</div></div>
          <button onClick={() => comprar(p)}>Comprar</button>
        </div>
      ))}
      <div className="tarjeta">
        <div><b>Plan premium</b><div className="gris">Clases grabadas y reserva prioritaria · 30 €</div></div>
        <button onClick={() => comprar({ bono: 'premium', nombre: 'Plan premium', importe: 30 })}>Hazte premium</button>
      </div>
      {mensaje && <p className="gris">{mensaje}</p>}
    </>
  )
}
