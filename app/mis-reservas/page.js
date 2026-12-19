import { redirect } from 'next/navigation'
import { clienteServidor, usuarioActual } from '@/lib/supabase/servidor'
import { cancelarReserva } from '@/app/acciones'

export const dynamic = 'force-dynamic'

export default async function MisReservas() {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  const supabase = await clienteServidor()
  const { data: reservas } = await supabase
    .from('reservas')
    .select('id, estado, clases (nombre, empieza)')
    .eq('alumna_id', usuario.id)
    .order('creada', { ascending: false })
  const { data: bono } = await supabase.from('bonos').select('clases_restantes').eq('alumna_id', usuario.id).single()

  return (
    <>
      <h1>Mis reservas</h1>
      <p className="gris">Te quedan {bono?.clases_restantes ?? 0} clases en tu bono.</p>
      {(reservas || []).map((r) => (
        <div className="tarjeta" key={r.id}>
          <div>
            <b>{r.clases?.nombre}</b> · {r.estado}
            <div className="gris">{r.clases && new Date(r.clases.empieza).toLocaleString('es-ES')}</div>
          </div>
          {r.estado === 'activa' && (
            <form action={cancelarReserva}>
              <input type="hidden" name="reserva_id" value={r.id} />
              <button>Cancelar</button>
            </form>
          )}
        </div>
      ))}
      {!reservas?.length && <p className="gris">Aún no tienes reservas.</p>}
    </>
  )
}
