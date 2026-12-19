import './globals.css'
import AvisoConfig from '@/componentes/AvisoConfig'

export const metadata = { title: 'Reserva Ya · estudio de yoga (prácticas)' }

export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>
        <header>
          <strong>Reserva Ya</strong>
          <a href="/">Horario</a>
          <a href="/mis-reservas">Mis reservas</a>
          <a href="/bonos">Bonos</a>
          <a href="/facturas">Facturas</a>
          <a href="/perfil">Perfil</a>
          <a href="/admin">Admin</a>
          <a href="/entrar">Entrar</a>
        </header>
        <main>
          <p className="aviso">App de prácticas del curso «Blinda lo que construyes con IA». Es vulnerable a propósito: úsala solo con datos inventados.</p>
          <AvisoConfig />
          {children}
        </main>
      </body>
    </html>
  )
}
