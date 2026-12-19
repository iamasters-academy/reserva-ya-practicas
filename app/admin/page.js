import { redirect } from 'next/navigation'
import { clienteServidor, usuarioActual } from '@/lib/supabase/servidor'
import { clienteAdmin } from '@/lib/supabase/admin'
import { devolverClases } from '@/app/admin/acciones'

export const dynamic = 'force-dynamic'

export default async function Admin() {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  const supabase = await clienteServidor()
  const { data: yo } = await supabase.from('perfiles').select('rol').eq('id', usuario.id).single()
  if (yo?.rol !== 'admin') return <p>Esta zona es solo para Lucía.</p>

  const { data: alumnas } = await clienteAdmin().from('perfiles').select('id, nombre, telefono, plan, bonos (id, clases_restantes)')
  return (
    <>
      <h1>Panel de Lucía</h1>
      {(alumnas || []).map((a) => (
        <div className="tarjeta" key={a.id}>
          <div><b>{a.nombre || '(sin nombre)'}</b> · {a.plan}<div className="gris">{a.telefono} · {a.bonos?.[0]?.clases_restantes ?? 0} clases</div></div>
          <form action={devolverClases}>
            <input type="hidden" name="bono_id" value={a.bonos?.[0]?.id || ''} />
            <input type="hidden" name="clases" value="1" />
            <button>Devolver 1 clase</button>
          </form>
        </div>
      ))}
    </>
  )
}
