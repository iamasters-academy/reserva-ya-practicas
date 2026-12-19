import { clienteAdmin } from '@/lib/supabase/admin'
import { exigirUsuario, esAdmin } from '@/lib/permisos'
import { devolverClases } from '@/app/admin/acciones'

export const dynamic = 'force-dynamic'

export default async function Admin() {
  const usuario = await exigirUsuario()
  if (!(await esAdmin(usuario))) return <p>Esta zona es solo para Lucía.</p>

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
