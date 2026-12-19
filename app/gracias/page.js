// La página de gracias solo da las gracias: lo pagado lo activa el aviso firmado de Stripe
export default function Gracias() {
  return (
    <>
      <h1>¡Gracias por tu compra!</h1>
      <p>Lo que has comprado se activa en tu cuenta en unos segundos.</p>
      <a className="boton" href="/mis-reservas">Ver mis reservas</a>
    </>
  )
}
