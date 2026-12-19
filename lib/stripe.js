import 'server-only'
import Stripe from 'stripe'

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('Falta STRIPE_SECRET_KEY (la de modo prueba) en .env.local')
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

// El precio lo decide el servidor: el navegador solo dice qué producto quiere
export const PRODUCTOS = {
  cinco: { precio: process.env.STRIPE_PRECIO_BONO_5, clases: 5, concepto: 'Bono 5 clases' },
  diez: { precio: process.env.STRIPE_PRECIO_BONO_10, clases: 10, concepto: 'Bono 10 clases' },
  premium: { precio: process.env.STRIPE_PRECIO_PREMIUM, clases: 0, concepto: 'Plan premium' },
}
