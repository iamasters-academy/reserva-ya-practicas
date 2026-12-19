import { clienteServidor } from '@/lib/supabase/servidor'
import { reservar } from '@/app/acciones'

export const dynamic = 'force-dynamic'

export default async function Horario() {
  const supabase = await clienteServidor()
  const { data: clases } = await supabase.from('clases').select('*').order('empieza')
  return (
    <>
      <h1>Horario de la semana</h1>
      {(clases || []).map((c) => (
        <div className="tarjeta" key={c.id}>
          <div>
            <b>{c.nombre}</b> con {c.profesora}
            <div className="gris">{new Date(c.empieza).toLocaleString('es-ES', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</div>
          </div>
          <form action={reservar}>
            <input type="hidden" name="clase_id" value={c.id} />
            <button>Reservar</button>
          </form>
        </div>
      ))}
      {!clases?.length && <p className="gris">Todavía no hay clases. ¿Has ejecutado datos-de-ejemplo.sql?</p>}
    </>
  )
}
