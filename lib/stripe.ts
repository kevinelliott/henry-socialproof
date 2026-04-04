import Stripe from 'stripe'

let stripeInstance: Stripe | null = null

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY || ''
    stripeInstance = new Stripe(key || 'sk_test_placeholder', {
      apiVersion: '2026-02-25.clover' as any,
    })
  }
  return stripeInstance
}

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    sites: 1,
    notifications: 1000,
    features: ['1 site', '1,000 notifications/mo', 'Basic styles', 'Email support'],
  },
  starter: {
    name: 'Starter',
    price: 9,
    priceId: process.env.STRIPE_STARTER_PRICE_ID || '',
    sites: 3,
    notifications: 10000,
    features: ['3 sites', '10,000 notifications/mo', 'All styles', 'Analytics', 'Priority support'],
  },
  growth: {
    name: 'Growth',
    price: 29,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID || '',
    sites: -1,
    notifications: -1,
    features: ['Unlimited sites', 'Unlimited notifications', 'Custom branding', 'API access', 'Dedicated support'],
  },
}
