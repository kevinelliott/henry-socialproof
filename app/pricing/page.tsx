'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

const PLANS = [
  {
    key: 'free',
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Perfect for trying it out',
    features: [
      '1 website',
      '1,000 notifications/mo',
      'Basic styles (rounded)',
      'Community support',
      'SocialProof branding',
    ],
    missing: ['Analytics', 'Custom branding', 'API access', 'Priority support'],
    cta: 'Start Free',
    href: '/dashboard',
    highlight: false,
  },
  {
    key: 'starter',
    name: 'Starter',
    price: 9,
    period: 'month',
    description: 'For growing stores',
    features: [
      '3 websites',
      '10,000 notifications/mo',
      'All styles (rounded, minimal, card)',
      'Full analytics dashboard',
      'Priority email support',
      'Remove SocialProof branding',
    ],
    missing: ['Custom branding', 'API access'],
    cta: 'Start Starter',
    href: '/dashboard',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    key: 'growth',
    name: 'Growth',
    price: 29,
    period: 'month',
    description: 'For serious e-commerce',
    features: [
      'Unlimited websites',
      'Unlimited notifications',
      'All styles + custom CSS',
      'Advanced analytics + exports',
      'Full API access',
      'Custom branding / white-label',
      'Dedicated support',
      'Webhook integrations',
    ],
    missing: [],
    cta: 'Start Growth',
    href: '/dashboard',
    highlight: false,
  },
]

const FAQ = [
  {
    q: 'Is there a free trial?',
    a: 'Yes! The Free plan is free forever — no credit card required. You can upgrade anytime when you need more sites or notifications.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Absolutely. Cancel anytime from your dashboard. No cancellation fees. Your plan continues until the end of the billing period.',
  },
  {
    q: 'What happens if I exceed my notification limit?',
    a: 'Notifications pause until the next billing cycle. We\'ll email you a heads up before you hit the limit. You can upgrade anytime.',
  },
  {
    q: 'Does it work with Shopify / WooCommerce / Webflow?',
    a: 'Yes — it\'s one script tag that works with any website. We also have native Shopify integration coming soon.',
  },
  {
    q: 'Can I show my own real events?',
    a: 'Yes! Use our API to push real purchase, signup, and review events from your store. Events appear as notifications on your site.',
  },
]

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  async function handleCheckout(planKey: string) {
    if (planKey === 'free') {
      window.location.href = '/dashboard'
      return
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else if (data.demo) {
        alert('Stripe is not configured. In production, this would redirect to Stripe checkout. Redirecting to dashboard...')
        window.location.href = '/dashboard'
      }
    } catch {
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950">
      <Navbar />

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-extrabold text-white mb-4">
              Simple, honest pricing
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              No setup fees. No hidden charges. Competitors charge $25-99/mo for the same features.
              We charge $9.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {PLANS.map((plan) => (
              <div
                key={plan.key}
                className={`relative rounded-2xl p-8 flex flex-col ${
                  plan.highlight
                    ? 'bg-emerald-500/10 border-2 border-emerald-500 shadow-xl shadow-emerald-500/10'
                    : 'bg-slate-900 border border-slate-800'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-900 text-xs font-bold px-4 py-1.5 rounded-full">
                    {plan.badge}
                  </div>
                )}

                <div className="mb-8">
                  <h2 className="text-white font-bold text-xl mb-1">{plan.name}</h2>
                  <p className="text-slate-500 text-sm mb-6">{plan.description}</p>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-extrabold text-white">${plan.price}</span>
                    {plan.price > 0 && <span className="text-slate-500 mb-2">/{plan.period}</span>}
                    {plan.price === 0 && <span className="text-slate-500 mb-2">{plan.period}</span>}
                  </div>
                </div>

                <div className="flex-1 mb-8">
                  <ul className="space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm">
                        <span className="text-emerald-400 font-bold flex-shrink-0">✓</span>
                        <span className="text-slate-300">{f}</span>
                      </li>
                    ))}
                    {plan.missing.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm">
                        <span className="text-slate-700 flex-shrink-0">✕</span>
                        <span className="text-slate-600">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleCheckout(plan.key)}
                  className={`w-full py-3 rounded-xl font-bold transition-all ${
                    plan.highlight
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-900 shadow-lg shadow-emerald-500/25'
                      : 'border border-slate-700 hover:border-slate-500 text-white hover:bg-slate-800'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>

          {/* Comparison note */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-16">
            <h3 className="text-white font-bold text-xl mb-4 text-center">vs. the competition</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-3 px-4 text-slate-500">Feature</th>
                    <th className="text-center py-3 px-4 text-emerald-400 font-bold">SocialProof $9</th>
                    <th className="text-center py-3 px-4 text-slate-500">Fomo $25</th>
                    <th className="text-center py-3 px-4 text-slate-500">UseProof $29</th>
                    <th className="text-center py-3 px-4 text-slate-500">Proof $79</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Purchase notifications', '✓', '✓', '✓', '✓'],
                    ['Signup notifications', '✓', '✓', '✓', '✓'],
                    ['Visitor count', '✓', '✗', '✓', '✓'],
                    ['Review notifications', '✓', '✓', '✗', '✓'],
                    ['Analytics', '✓', '✓', '✓', '✓'],
                    ['API access', '✓', '✓', '✗', '✓'],
                    ['Multiple sites', '✓ (3)', '✗ (1)', '✗ (1)', '✓ (3)'],
                    ['Monthly price', '$9', '$25', '$29', '$79'],
                  ].map(([feature, ...vals]) => (
                    <tr key={feature as string} className="border-b border-slate-800/50">
                      <td className="py-3 px-4 text-slate-400">{feature}</td>
                      {vals.map((val, i) => (
                        <td key={i} className={`py-3 px-4 text-center ${
                          i === 0 ? (val === '✓' || val?.toString().startsWith('✓') ? 'text-emerald-400 font-semibold' : 'text-slate-600') :
                          (val === '✓' || val?.toString().startsWith('✓') ? 'text-slate-400' : 'text-slate-700')
                        }`}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-2xl mx-auto">
            <h3 className="text-3xl font-bold text-white text-center mb-8">Frequently asked questions</h3>
            <div className="space-y-4">
              {FAQ.map(({ q, a }, i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="text-white font-medium">{q}</span>
                    <span className={`text-slate-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  {openFaq === i && (
                    <div className="px-6 pb-4">
                      <p className="text-slate-400 leading-relaxed">{a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-20">
            <h3 className="text-3xl font-bold text-white mb-4">Ready to boost your conversions?</h3>
            <p className="text-slate-400 mb-8">Join 2,400+ stores. Start free, no credit card needed.</p>
            <Link
              href="/dashboard"
              className="inline-block bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-lg px-10 py-4 rounded-2xl transition-all hover:scale-105 shadow-lg shadow-emerald-500/25"
            >
              Start Free Today →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
