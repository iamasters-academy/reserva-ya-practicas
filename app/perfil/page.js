'use client'

import { useEffect, useState } from 'react'
import { clienteNavegador } from '@/lib/supabase/navegador'

export default function Perfil() {
  const [perfil, setPerfil] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const supabase = clienteNavegador()

  useEffect(() => {
    supabase.from('perfiles').select('*').maybeSingle().then(({ data }) => setPerfil(data))
  }, [])

  async function guardar(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const { error } = await supabase.from('perfiles')
      .update({ nombre: f.get('nombre'), telefono: f.get('telefono') })
      .eq('id', perfil.id)
    setMensaje(error ? error.message : 'Guardado')
  }

  if (!perfil) return <p className="gris">Entra para ver tu perfil.</p>
  return (
    <>
      <h1>Mi perfil</h1>
      <p className="gris">Plan: {perfil.plan}</p>
      <form className="columna" onSubmit={guardar}>
        <label>Nombre<input name="nombre" defaultValue={perfil.nombre} /></label>
        <label>Teléfono<input name="telefono" defaultValue={perfil.telefono} /></label>
        <button>Guardar</button>
      </form>
      {mensaje && <p className="gris">{mensaje}</p>}
    </>
  )
}
