'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import NotificationPopup, { NotificationData } from '@/components/NotificationPopup'

const DEMO_NOTIFICATIONS: NotificationData[] = [
  { id: '1', type: 'purchase', name: 'Sarah M.', location: 'Austin, TX', product: 'Premium Plan', timeAgo: '2 minutes ago' },
  { id: '2', type: 'signup', name: 'James K.', location: 'London, UK', product: 'Starter Plan', timeAgo: 'just now' },
  { id: '3', type: 'review', name: 'Emily R.', location: 'New York, NY', rating: 5, timeAgo: '5 minutes ago' },
  { id: '4', type: 'visitor', count: 127, timeAgo: 'right now' },
  { id: '5', type: 'purchase', name: 'Carlos V.', location: 'Miami, FL', product: 'Growth Plan', timeAgo: '1 minute ago' },
  { id: '6', type: 'signup', name: 'Aisha T.', location: 'Toronto, CA', product: 'Starter Plan', timeAgo: '3 minutes ago' },
]

const DEMO_STYLES: Array<{ label: string; notification: NotificationData; style: 'minimal' | 'rounded' | 'card' }> = [
  {
    label: 'Purchase Notification',
    style: 'rounded',
    notification: { id: 'd1', type: 'purchase', name: 'Sarah M.', location: 'Austin, TX', product: 'Premium Plan', timeAgo: '2 min ago' },
  },
  {
    label: 'Signup Notification',
    style: 'card',
    notification: { id: 'd2', type: 'signup', name: 'James K.', location: 'London, UK', product: 'Starter Plan', timeAgo: 'just now' },
  },
  {
    label: 'Review Notification',
    style: 'rounded',
    notification: { id: 'd3', type: 'review', name: 'Emily R.', location: 'New York, NY', rating: 5, timeAgo: '5 min ago' },
  },
  {
    label: 'Visitor Count',
    style: 'minimal',
    notification: { id: 'd4', type: 'visitor', count: 127, timeAgo: 'right now' },
  },
]

export default function LandingPage() {
  const [currentNotif, setCurrentNotif] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const cycle = () => {
      setVisible(false)
      setTimeout(() => {
        setCurrentNotif((prev) => (prev + 1) % DEMO_NOTIFICATIONS.length)
        setVisible(true)
      }, 600)
    }
    const interval = setInterval(cycle, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-4 py-1.5 text-emerald-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Showing 23,847 notifications today
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
            Boost conversions by{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300">
              15%
            </span>
            <br />
            with one line of code
          </h1>

          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Add real-time purchase notifications, signup alerts, and social proof widgets to any website.
            Watch your conversion rate climb — just $9/mo.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/dashboard"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-lg px-8 py-4 rounded-xl transition-all hover:scale-105 shadow-lg shadow-emerald-500/25"
            >
              Start Free — No Credit Card Required
            </Link>
            <Link
              href="/demo"
              className="border border-slate-700 hover:border-slate-500 text-white font-semibold text-lg px-8 py-4 rounded-xl transition-all hover:bg-slate-800/50"
            >
              See Live Demo →
            </Link>
          </div>

          {/* Code snippet */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 max-w-lg mx-auto font-mono text-sm">
            <div className="flex gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
            </div>
            <code className="text-slate-300">
              <span className="text-slate-500">&lt;</span>
              <span className="text-emerald-400">script</span>
              <span className="text-blue-400"> src</span>
              <span className="text-slate-300">=</span>
              <span className="text-yellow-300">&quot;https://socialproof.app/sp.js&quot;</span>
              <span className="text-slate-500">&gt;&lt;/</span>
              <span className="text-emerald-400">script</span>
              <span className="text-slate-500">&gt;</span>
            </code>
          </div>
        </div>

        {/* Floating demo notification */}
        <NotificationPopup
          notification={DEMO_NOTIFICATIONS[currentNotif]}
          position="bottom-left"
          style="rounded"
          visible={visible}
        />
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-slate-800 bg-slate-900/50">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '23,847', label: 'Notifications today' },
            { value: '14.7%', label: 'Avg conversion lift' },
            { value: '2,400+', label: 'Active stores' },
            { value: '< 1KB', label: 'Script size' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-extrabold text-emerald-400 mb-1">{stat.value}</div>
              <div className="text-slate-500 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Notification Style Showcase */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Four notification types. One widget.</h2>
            <p className="text-slate-400 text-lg">Every type of social proof your store needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DEMO_STYLES.map(({ label, notification, style }) => (
              <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-4">{label}</p>
                <InlineNotification notification={notification} style={style} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Live in 60 seconds</h2>
            <p className="text-slate-400 text-lg">No developers needed. No complex setup.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Add script tag',
                desc: 'Paste one line of code into your website\'s HTML. Works with Shopify, WordPress, Webflow, or any site.',
                icon: '📋',
              },
              {
                step: '02',
                title: 'Configure style',
                desc: 'Pick your notification style, position, colors, and timing from our visual dashboard. No coding required.',
                icon: '🎨',
              },
              {
                step: '03',
                title: 'Watch conversions grow',
                desc: 'Real visitors see real-time notifications. Track your conversion lift in your analytics dashboard.',
                icon: '📈',
              },
            ].map(({ step, title, desc, icon }) => (
              <div key={step} className="relative">
                <div className="text-6xl mb-4">{icon}</div>
                <div className="text-emerald-500 font-mono text-sm font-bold mb-2">STEP {step}</div>
                <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
                <p className="text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Why pay more?</h2>
            <p className="text-slate-400 text-lg">Same results, fraction of the cost.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-4 px-6 text-slate-400 font-medium">Product</th>
                  <th className="text-center py-4 px-6 text-slate-400 font-medium">Price/mo</th>
                  <th className="text-center py-4 px-6 text-slate-400 font-medium">Sites</th>
                  <th className="text-center py-4 px-6 text-slate-400 font-medium">Notifications</th>
                  <th className="text-center py-4 px-6 text-slate-400 font-medium">Analytics</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-emerald-500/30 bg-emerald-500/5">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center">
                        <span className="text-slate-900 font-bold text-xs">SP</span>
                      </div>
                      <span className="text-white font-bold">SocialProof</span>
                      <span className="bg-emerald-500 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">Best Value</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-center text-emerald-400 font-bold text-lg">$9</td>
                  <td className="py-4 px-6 text-center text-white">3</td>
                  <td className="py-4 px-6 text-center text-white">10,000</td>
                  <td className="py-4 px-6 text-center text-emerald-400">✓</td>
                </tr>
                {[
                  { name: 'Fomo', price: '$25', sites: '1', notifs: '5,000', analytics: '✓' },
                  { name: 'UseProof', price: '$29', sites: '1', notifs: '10,000', analytics: '✓' },
                  { name: 'Proof', price: '$79', sites: '3', notifs: 'Unlimited', analytics: '✓' },
                  { name: 'Nudge.co', price: '$99', sites: 'Unlimited', notifs: 'Unlimited', analytics: '✓' },
                ].map((row) => (
                  <tr key={row.name} className="border-b border-slate-800 hover:bg-slate-900/50">
                    <td className="py-4 px-6 text-slate-400">{row.name}</td>
                    <td className="py-4 px-6 text-center text-slate-500">{row.price}</td>
                    <td className="py-4 px-6 text-center text-slate-500">{row.sites}</td>
                    <td className="py-4 px-6 text-center text-slate-500">{row.notifs}</td>
                    <td className="py-4 px-6 text-center text-slate-500">{row.analytics}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Loved by store owners</h2>
            <p className="text-slate-400 text-lg">Real results from real businesses.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "I was skeptical at first, but after adding SocialProof to my Shopify store, my add-to-cart rate jumped 18% in the first week. The setup took literally 2 minutes.",
                author: 'Marcus T.',
                role: 'Shopify Store Owner',
                metric: '+18% add-to-cart',
              },
              {
                quote: "We switched from Fomo after our contract ended and saved $192/year for literally the same features. The notifications look even cleaner. No-brainer.",
                author: 'Priya S.',
                role: 'DTC Brand Founder',
                metric: '$192/yr saved',
              },
              {
                quote: "The visitor count notification alone is worth it. Customers see '47 people viewing this' and suddenly the product feels scarce. Checkout rate up 22%.",
                author: 'Derek M.',
                role: 'E-commerce Director',
                metric: '+22% checkout rate',
              },
            ].map(({ quote, author, role, metric }) => (
              <div key={author} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col">
                <div className="text-emerald-400 text-3xl mb-4">"</div>
                <p className="text-slate-300 leading-relaxed flex-1 mb-6">{quote}</p>
                <div>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-1.5 text-emerald-400 text-sm font-bold inline-block mb-4">
                    {metric}
                  </div>
                  <div>
                    <div className="text-white font-semibold">{author}</div>
                    <div className="text-slate-500 text-sm">{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <span className="text-slate-900 font-bold text-2xl">SP</span>
          </div>
          <h2 className="text-5xl font-extrabold text-white mb-6">
            Ready to boost your conversions?
          </h2>
          <p className="text-slate-400 text-xl mb-10">
            Join 2,400+ stores using SocialProof. Start free, upgrade when you&apos;re ready.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold text-xl px-10 py-5 rounded-2xl transition-all hover:scale-105 shadow-xl shadow-emerald-500/30"
          >
            Start Free — No Credit Card Required
          </Link>
          <p className="text-slate-600 text-sm mt-4">Free plan includes 1 site & 1,000 notifications/mo</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-sm">SP</span>
            </div>
            <span className="text-white font-bold">SocialProof</span>
          </div>
          <div className="flex gap-8 text-slate-500 text-sm">
            <Link href="/demo" className="hover:text-white transition-colors">Demo</Link>
            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          </div>
          <p className="text-slate-600 text-sm">© 2026 SocialProof. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

// Inline notification component for showcase (no absolute positioning)
function InlineNotification({
  notification,
  style,
}: {
  notification: NotificationData
  style: 'minimal' | 'rounded' | 'card'
}) {
  const styleClasses = {
    minimal: 'bg-slate-800 border border-slate-700 rounded-lg shadow-lg',
    rounded: 'bg-white rounded-2xl shadow-xl border border-gray-100',
    card: 'bg-white rounded-xl shadow-lg border border-gray-200',
  }
  const textColor = style === 'minimal' ? 'text-white' : 'text-gray-900'
  const subColor = style === 'minimal' ? 'text-slate-400' : 'text-gray-500'

  function getInitials(name: string) {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }
  const avatarColors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500']
  const avatarColor = avatarColors[(notification.name || 'A').charCodeAt(0) % avatarColors.length]

  if (notification.type === 'visitor') {
    return (
      <div className={`p-3 ${styleClasses[style]} inline-flex items-center gap-3 max-w-xs`}>
        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        <div>
          <p className={`text-sm font-semibold ${textColor}`}><span className="text-blue-500 font-bold">{notification.count}</span> people viewing</p>
          <p className={`text-xs ${subColor}`}>this page right now</p>
        </div>
      </div>
    )
  }

  if (notification.type === 'review') {
    return (
      <div className={`p-3 ${styleClasses[style]} inline-flex items-center gap-3 max-w-xs`}>
        <div className={`w-10 h-10 ${avatarColor} rounded-full flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-xs font-bold">{getInitials(notification.name || 'A')}</span>
        </div>
        <div>
          <p className={`text-sm font-semibold ${textColor}`}>{notification.name}</p>
          <p className={`text-xs ${subColor}`}>from {notification.location}</p>
          <div className="flex gap-0.5 mt-0.5">{Array.from({ length: notification.rating || 5 }).map((_, i) => <span key={i} className="text-yellow-400 text-xs">★</span>)}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={`p-3 ${styleClasses[style]} inline-flex items-center gap-3 max-w-xs`}>
      <div className={`w-10 h-10 ${avatarColor} rounded-full flex items-center justify-center flex-shrink-0`}>
        <span className="text-white text-xs font-bold">{getInitials(notification.name || 'A')}</span>
      </div>
      <div>
        <p className={`text-sm font-semibold ${textColor}`}>{notification.name}</p>
        <p className={`text-xs ${subColor}`}>from {notification.location} {notification.type === 'signup' ? 'just signed up' : 'just purchased'}</p>
        {notification.product && <p className={`text-xs font-medium ${style === 'minimal' ? 'text-emerald-400' : 'text-emerald-600'}`}>{notification.product}</p>}
      </div>
      <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
    </div>
  )
}
