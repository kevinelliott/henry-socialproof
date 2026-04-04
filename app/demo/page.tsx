'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
import NotificationPopup, { NotificationData } from '@/components/NotificationPopup'

const ALL_NOTIFICATIONS: NotificationData[] = [
  { id: '1', type: 'purchase', name: 'Sarah M.', location: 'Austin, TX', product: 'Wireless Headphones Pro', timeAgo: '2 minutes ago' },
  { id: '2', type: 'visitor', count: 127, timeAgo: 'right now' },
  { id: '3', type: 'purchase', name: 'James K.', location: 'London, UK', product: 'Leather Wallet', timeAgo: 'just now' },
  { id: '4', type: 'review', name: 'Emily R.', location: 'New York, NY', rating: 5, timeAgo: '5 minutes ago' },
  { id: '5', type: 'signup', name: 'Carlos V.', location: 'Miami, FL', product: 'Premium Newsletter', timeAgo: '1 minute ago' },
  { id: '6', type: 'purchase', name: 'Aisha T.', location: 'Toronto, CA', product: 'Smart Watch Elite', timeAgo: '3 minutes ago' },
  { id: '7', type: 'visitor', count: 94, timeAgo: 'right now' },
  { id: '8', type: 'review', name: 'Marcus W.', location: 'Chicago, IL', rating: 5, timeAgo: '8 minutes ago' },
  { id: '9', type: 'signup', name: 'Priya S.', location: 'Sydney, AU', product: 'VIP Access', timeAgo: 'just now' },
  { id: '10', type: 'purchase', name: 'Derek M.', location: 'Seattle, WA', product: 'Noise Canceling Buds', timeAgo: '4 minutes ago' },
]

const PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Headphones Pro',
    price: 149.99,
    originalPrice: 199.99,
    emoji: '🎧',
    badge: 'Best Seller',
    rating: 4.8,
    reviews: 2847,
  },
  {
    id: 2,
    name: 'Smart Watch Elite',
    price: 299.99,
    originalPrice: 399.99,
    emoji: '⌚',
    badge: 'New',
    rating: 4.9,
    reviews: 1203,
  },
  {
    id: 3,
    name: 'Noise Canceling Buds',
    price: 89.99,
    originalPrice: 119.99,
    emoji: '🎵',
    badge: 'Sale',
    rating: 4.7,
    reviews: 4521,
  },
  {
    id: 4,
    name: 'Leather Wallet',
    price: 49.99,
    originalPrice: 69.99,
    emoji: '👜',
    badge: null,
    rating: 4.6,
    reviews: 892,
  },
]

type Position = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
type Style = 'minimal' | 'rounded' | 'card'

export default function DemoPage() {
  const [currentNotif, setCurrentNotif] = useState<NotificationData | null>(null)
  const [visible, setVisible] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [cartFlash, setCartFlash] = useState(false)

  // Controls
  const [showPurchase, setShowPurchase] = useState(true)
  const [showSignup, setShowSignup] = useState(true)
  const [showReview, setShowReview] = useState(true)
  const [showVisitor, setShowVisitor] = useState(true)
  const [position, setPosition] = useState<Position>('bottom-left')
  const [style, setStyle] = useState<Style>('rounded')
  const [interval, setIntervalMs] = useState(4000)

  const notifIndex = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const getFiltered = useCallback(() => {
    return ALL_NOTIFICATIONS.filter((n) => {
      if (n.type === 'purchase' && !showPurchase) return false
      if (n.type === 'signup' && !showSignup) return false
      if (n.type === 'review' && !showReview) return false
      if (n.type === 'visitor' && !showVisitor) return false
      return true
    })
  }, [showPurchase, showSignup, showReview, showVisitor])

  const showNext = useCallback(() => {
    const filtered = getFiltered()
    if (filtered.length === 0) return

    setVisible(false)
    setTimeout(() => {
      notifIndex.current = (notifIndex.current + 1) % filtered.length
      setCurrentNotif(filtered[notifIndex.current])
      setVisible(true)
    }, 400)

    timerRef.current = setTimeout(showNext, interval + 4000)
  }, [getFiltered, interval])

  useEffect(() => {
    const filtered = getFiltered()
    if (filtered.length > 0) {
      setCurrentNotif(filtered[0])
      setVisible(true)
    }
    timerRef.current = setTimeout(showNext, interval + 4000)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [showNext, interval, getFiltered])

  function addToCart(productName: string) {
    setCartCount((c) => c + 1)
    setCartFlash(true)
    setTimeout(() => setCartFlash(false), 600)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Store Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">SH</span>
            </div>
            <span className="font-bold text-gray-900 text-lg">ShopHub</span>
            <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full font-medium">Demo Store</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#" className="hover:text-gray-900">Electronics</a>
            <a href="#" className="hover:text-gray-900">Accessories</a>
            <a href="#" className="hover:text-gray-900">Sale</a>
          </div>
          <div className="flex items-center gap-4">
            <button
              className={`relative p-2 rounded-lg transition-colors ${cartFlash ? 'bg-emerald-100' : 'hover:bg-gray-100'}`}
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        {/* Store Content */}
        <div className="flex-1 min-w-0">
          {/* Banner */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 mb-8 text-white">
            <div className="flex items-center gap-2 text-indigo-200 text-sm mb-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              LIVE SOCIAL PROOF DEMO — Notifications below are real-time
            </div>
            <h1 className="text-3xl font-extrabold mb-2">Summer Tech Sale</h1>
            <p className="text-indigo-200 mb-4">Up to 40% off premium electronics. Limited time only.</p>
            <div className="flex items-center gap-2">
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">Free Shipping</span>
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">30-Day Returns</span>
            </div>
          </div>

          {/* Products Grid */}
          <h2 className="text-xl font-bold text-gray-900 mb-4">Featured Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {PRODUCTS.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                {/* Product Image Placeholder */}
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 h-48 flex items-center justify-center relative">
                  <span className="text-7xl">{product.emoji}</span>
                  {product.badge && (
                    <span className={`absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-full ${
                      product.badge === 'Sale' ? 'bg-red-500 text-white' :
                      product.badge === 'New' ? 'bg-blue-500 text-white' :
                      'bg-yellow-400 text-yellow-900'
                    }`}>
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{product.name}</h3>

                  {/* Stars */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={`text-sm ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                      ))}
                    </div>
                    <span className="text-gray-500 text-sm">{product.rating} ({product.reviews.toLocaleString()})</span>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                    <span className="text-gray-400 line-through text-sm">${product.originalPrice}</span>
                    <span className="text-red-500 text-sm font-semibold">
                      -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                    </span>
                  </div>

                  <button
                    onClick={() => addToCart(product.name)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors active:scale-95"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Social Proof Attribution Banner */}
          <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-slate-900 font-bold text-xs">SP</span>
            </div>
            <div>
              <p className="text-emerald-800 font-semibold text-sm">This page is running SocialProof</p>
              <p className="text-emerald-600 text-xs mt-1">
                The notifications you see are powered by the SocialProof widget.{' '}
                <Link href="/pricing" className="underline font-medium">Add it to your store for $9/mo →</Link>
              </p>
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="w-72 flex-shrink-0 hidden lg:block">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <h3 className="text-white font-bold">Widget Control Panel</h3>
            </div>

            {/* Notification Types */}
            <div className="mb-6">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Notification Types</p>
              {[
                { label: '🛒 Purchases', value: showPurchase, set: setShowPurchase },
                { label: '👤 Signups', value: showSignup, set: setShowSignup },
                { label: '⭐ Reviews', value: showReview, set: setShowReview },
                { label: '👁️ Visitors', value: showVisitor, set: setShowVisitor },
              ].map(({ label, value, set }) => (
                <label key={label} className="flex items-center justify-between py-2 cursor-pointer">
                  <span className="text-slate-300 text-sm">{label}</span>
                  <button
                    onClick={() => set(!value)}
                    className={`w-10 h-6 rounded-full transition-colors relative ${value ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${value ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </label>
              ))}
            </div>

            {/* Position */}
            <div className="mb-6">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Position</p>
              <div className="grid grid-cols-2 gap-2">
                {(['bottom-left', 'bottom-right', 'top-left', 'top-right'] as Position[]).map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setPosition(pos)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                      position === pos ? 'bg-emerald-500 text-slate-900' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {pos.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Style */}
            <div className="mb-6">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Style</p>
              <div className="grid grid-cols-3 gap-2">
                {(['minimal', 'rounded', 'card'] as Style[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                      style === s ? 'bg-emerald-500 text-slate-900' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Timing */}
            <div className="mb-6">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Interval: <span className="text-emerald-400">{interval / 1000}s</span>
              </p>
              <input
                type="range"
                min={2000}
                max={10000}
                step={1000}
                value={interval}
                onChange={(e) => setIntervalMs(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-slate-600 text-xs mt-1">
                <span>2s</span>
                <span>10s</span>
              </div>
            </div>

            <Link
              href="/pricing"
              className="block w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-3 rounded-xl text-center text-sm transition-colors"
            >
              Add to Your Store →
            </Link>
          </div>
        </div>
      </div>

      {/* Actual notification widget */}
      <NotificationPopup
        notification={currentNotif}
        position={position}
        style={style}
        visible={visible}
      />
    </div>
  )
}
