import { clienteServidor, usuarioActual } from '@/lib/supabase/servidor'

export async function GET(request, { params }) {
  const usuario = await usuarioActual()
  if (!usuario) return new Response('Inicia sesión para descargar tus facturas', { status: 401 })

  const { id } = await params
  const supabase = await clienteServidor()
  const { data: f } = await supabase.from('facturas').select('*').eq('id', Number(id)).eq('alumna_id', usuario.id).maybeSingle()
  if (!f) return new Response('Factura no encontrada', { status: 404 })

  const texto = [
    'RESERVA YA · Estudio de yoga de Lucía (datos inventados)',
    `Factura n.º ${f.id} · ${new Date(f.creada).toLocaleDateString('es-ES')}`,
    `Cliente: ${f.nombre}`,
    `Concepto: ${f.concepto}`,
    `Importe: ${f.importe} €`,
  ].join('\n')
  return new Response(texto, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Disposition': `attachment; filename="factura-${f.id}.txt"` },
  })
}
