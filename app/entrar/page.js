'use client'

import { useState } from 'react'
import { clienteNavegador } from '@/lib/supabase/navegador'

export default function Entrar() {
  const [mensaje, setMensaje] = useState('')
  const supabase = clienteNavegador()

  async function enviar(e, registro) {
    e.preventDefault()
    const f = new FormData(e.target.form || e.target)
    const email = f.get('email'), password = f.get('password')
    const r = registro
      ? await supabase.auth.signUp({ email, password, options: { data: { nombre: f.get('nombre') } } })
      : await supabase.auth.signInWithPassword({ email, password })
    if (r.error) return setMensaje(r.error.message)
    if (registro && !r.data.session) return setMensaje('Cuenta creada. Mira tu correo para confirmarla y luego entra.')
    window.location.href = '/mis-reservas'
  }

  return (
    <>
      <h1>Entrar</h1>
      <form className="columna" onSubmit={(e) => enviar(e, false)}>
        <label>Nombre (solo para crear la cuenta)<input name="nombre" /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Contraseña<input name="password" type="password" required minLength={8} /></label>
        <button>Entrar</button>{' '}
        <button type="button" onClick={(e) => enviar(e, true)}>Crear cuenta</button>
      </form>
      {mensaje && <p className="gris">{mensaje}</p>}
    </>
  )
}
