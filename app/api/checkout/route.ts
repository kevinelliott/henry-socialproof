import { NextRequest, NextResponse } from 'next/server'

const PRICE_IDS: Record<string, string> = {
  starter: process.env.STRIPE_STARTER_PRICE_ID || '',
  growth: process.env.STRIPE_GROWTH_PRICE_ID || '',
}

export async function POST(req: NextRequest) {
  const { plan } = await req.json()

  if (!plan || plan === 'free') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  const secretKey = process.env.STRIPE_SECRET_KEY || ''

  if (!secretKey || secretKey === '') {
    return NextResponse.json({ demo: true, message: 'Stripe not configured — demo mode' })
  }

  try {
    const { getStripe } = await import('@/lib/stripe')
    const stripe = getStripe()
    const priceId = PRICE_IDS[plan]

    if (!priceId) {
      return NextResponse.json({ error: 'Invalid plan or price ID not configured' }, { status: 400 })
    }

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/dashboard?checkout=success`,
      cancel_url: `${origin}/pricing`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
