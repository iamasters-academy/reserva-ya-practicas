import Stripe from 'stripe'

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('Falta STRIPE_SECRET_KEY (la de modo prueba) en .env.local')
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

export const BONOS = {
  cinco: { nombre: 'Bono 5 clases', clases: 5, precio: 55 },
  diez: { nombre: 'Bono 10 clases', clases: 10, precio: 100 },
}
