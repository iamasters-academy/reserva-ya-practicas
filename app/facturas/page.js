import { redirect } from 'next/navigation'
import { clienteServidor, usuarioActual } from '@/lib/supabase/servidor'

export const dynamic = 'force-dynamic'

export default async function Facturas() {
  const usuario = await usuarioActual()
  if (!usuario) redirect('/entrar')
  const supabase = await clienteServidor()
  const { data: facturas } = await supabase.from('facturas').select('*').eq('alumna_id', usuario.id).order('id')
  return (
    <>
      <h1>Mis facturas</h1>
      {(facturas || []).map((f) => (
        <div className="tarjeta" key={f.id}>
          <div><b>Factura {f.id}</b> · {f.concepto}<div className="gris">{f.importe} €</div></div>
          <a className="boton" href={`/api/facturas/${f.id}`}>Descargar</a>
        </div>
      ))}
      {!facturas?.length && <p className="gris">Todavía no tienes facturas.</p>}
    </>
  )
}
