import { usuarioActual } from '@/lib/supabase/servidor'
import { clienteAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function Gracias({ searchParams }) {
  const { premium } = await searchParams
  const usuario = await usuarioActual()
  if (premium && usuario) {
    await clienteAdmin().from('perfiles').update({ plan: 'premium' }).eq('id', usuario.id)
  }
  return (
    <>
      <h1>¡Gracias por tu compra!</h1>
      <p>{premium ? 'Ya eres premium.' : 'Tus clases se suman a tu bono en unos segundos.'}</p>
      <a className="boton" href="/mis-reservas">Ver mis reservas</a>
    </>
  )
}
