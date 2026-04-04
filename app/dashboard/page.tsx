'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

type Site = {
  id: string
  domain: string
  site_key: string
  config: Record<string, unknown>
  created_at: string
}

type Event = {
  id: string
  type: string
  name: string
  location: string
  product: string
  rating: number
  created_at: string
}

const DEFAULT_CONFIG = {
  types: ['purchase', 'signup', 'review', 'visitor'],
  style: 'rounded',
  position: 'bottom-left',
  primaryColor: '#10b981',
  interval: 5000,
  duration: 4000,
}

export default function DashboardPage() {
  const [user, setUser] = useState<{ email?: string; id?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [sites, setSites] = useState<Site[]>([])
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [newDomain, setNewDomain] = useState('')
  const [addingSite, setAddingSite] = useState(false)
  const [tab, setTab] = useState<'overview' | 'widget' | 'events' | 'analytics' | 'embed'>('overview')
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [copied, setCopied] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ? { email: data.user.email, id: data.user.id } : null)
      setLoading(false)
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { email: session.user.email, id: session.user.id } : null)
      if (session?.user) loadSites(session.user.id)
    })
  }, [])

  async function loadSites(userId: string) {
    const { data } = await supabase.from('sites').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    if (data) {
      setSites(data)
      if (data.length > 0) {
        setSelectedSite(data[0])
        setConfig({ ...DEFAULT_CONFIG, ...(data[0].config || {}) })
        loadEvents(data[0].id)
      }
    }
  }

  async function loadEvents(siteId: string) {
    const { data } = await supabase.from('events').select('*').eq('site_id', siteId).order('created_at', { ascending: false }).limit(50)
    if (data) setEvents(data)
  }

  async function handleAuth() {
    setAuthLoading(true)
    setAuthError('')
    const fn = authMode === 'signin'
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password })
    const { error } = await fn
    if (error) setAuthError(error.message)
    setAuthLoading(false)
  }

  async function handleGoogleAuth() {
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/auth/callback` } })
  }

  async function handleGithubAuth() {
    await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: `${window.location.origin}/auth/callback` } })
  }

  async function addSite() {
    if (!newDomain.trim() || !user?.id) return
    setAddingSite(true)
    const siteKey = Math.random().toString(36).slice(2, 10)
    const domain = newDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
    const { data, error } = await supabase.from('sites').insert({
      user_id: user.id,
      domain,
      site_key: siteKey,
      config: DEFAULT_CONFIG,
    }).select().single()
    if (data) {
      setSites((prev) => [data, ...prev])
      setSelectedSite(data)
      setConfig({ ...DEFAULT_CONFIG, ...(data.config || {}) })
      setNewDomain('')
    }
    if (error) console.error(error)
    setAddingSite(false)
  }

  async function saveConfig() {
    if (!selectedSite) return
    const { data } = await supabase.from('sites').update({ config }).eq('id', selectedSite.id).select().single()
    if (data) {
      setSites((prev) => prev.map((s) => (s.id === data.id ? data : s)))
      setSelectedSite(data)
    }
  }

  function copyEmbed() {
    if (!selectedSite) return
    const code = `<script src="${window.location.origin}/api/embed/${selectedSite.site_key}/route.js" async><\/script>`
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function signOut() {
    supabase.auth.signOut()
    setUser(null)
    setSites([])
    setSelectedSite(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Auth screen
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                <span className="text-slate-900 font-bold">SP</span>
              </div>
              <span className="text-white font-bold text-xl">SocialProof</span>
            </Link>
            <h1 className="text-3xl font-bold text-white mb-2">
              {authMode === 'signin' ? 'Welcome back' : 'Get started free'}
            </h1>
            <p className="text-slate-400">
              {authMode === 'signin' ? "Sign in to your dashboard" : "Create your free account"}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            {/* OAuth Buttons */}
            <div className="flex flex-col gap-3 mb-6">
              <button
                onClick={handleGoogleAuth}
                className="flex items-center justify-center gap-3 border border-slate-700 hover:border-slate-600 text-white py-3 rounded-xl transition-colors hover:bg-slate-800"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </button>
              <button
                onClick={handleGithubAuth}
                className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl transition-colors border border-slate-700"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                </svg>
                Continue with GitHub
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <hr className="flex-1 border-slate-700" />
              <span className="text-slate-500 text-sm">or</span>
              <hr className="flex-1 border-slate-700" />
            </div>

            <div className="flex flex-col gap-4">
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAuth()}
                className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {authError && <p className="text-red-400 text-sm">{authError}</p>}
              <button
                onClick={handleAuth}
                disabled={authLoading}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-900 font-bold py-3 rounded-xl transition-colors"
              >
                {authLoading ? '...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </div>

            <p className="text-center text-slate-500 text-sm mt-6">
              {authMode === 'signin' ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="text-emerald-400 hover:text-emerald-300 font-medium"
              >
                {authMode === 'signin' ? 'Sign up free' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Dashboard Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-sm">SP</span>
            </div>
            <span className="text-white font-bold">SocialProof</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-slate-500 text-sm hidden md:block">{user.email}</span>
            <button onClick={signOut} className="text-slate-400 hover:text-white text-sm transition-colors">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0 hidden md:block">
          {/* Sites */}
          <div className="mb-6">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Your Sites</p>
            {sites.map((site) => (
              <button
                key={site.id}
                onClick={() => { setSelectedSite(site); setConfig({ ...DEFAULT_CONFIG, ...(site.config || {}) }); loadEvents(site.id) }}
                className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-colors ${
                  selectedSite?.id === site.id ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="w-6 h-6 bg-slate-700 rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-slate-300">{site.domain[0].toUpperCase()}</span>
                </div>
                <span className="text-sm truncate">{site.domain}</span>
              </button>
            ))}

            {/* Add site */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="yourdomain.com"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSite()}
                className="flex-1 bg-slate-800 border border-slate-700 text-white placeholder-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={addSite}
                disabled={addingSite || !newDomain.trim()}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-900 font-bold px-3 rounded-lg text-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Nav */}
          {selectedSite && (
            <div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">Dashboard</p>
              {([
                { key: 'overview', label: '📊 Overview' },
                { key: 'widget', label: '🎨 Widget Config' },
                { key: 'events', label: '📡 Event Feed' },
                { key: 'analytics', label: '📈 Analytics' },
                { key: 'embed', label: '🔧 Embed Code' },
              ] as const).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl mb-1 text-sm transition-colors ${
                    tab === key ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {!selectedSite ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🚀</div>
              <h2 className="text-2xl font-bold text-white mb-3">Add your first site</h2>
              <p className="text-slate-400 mb-6">Enter your domain name to get started.</p>
              <div className="flex gap-3 justify-center max-w-sm mx-auto">
                <input
                  type="text"
                  placeholder="yourstore.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addSite()}
                  className="flex-1 bg-slate-800 border border-slate-700 text-white placeholder-slate-600 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={addSite}
                  disabled={addingSite}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-6 rounded-xl"
                >
                  Add
                </button>
              </div>
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <div>
                  <h1 className="text-2xl font-bold text-white mb-2">{selectedSite.domain}</h1>
                  <p className="text-slate-500 mb-8">Site key: <code className="text-emerald-400">{selectedSite.site_key}</code></p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    {[
                      { label: 'Notifications Today', value: '0', sub: 'Add events to get started', color: 'text-emerald-400' },
                      { label: 'This Week', value: '0', sub: 'Notifications shown', color: 'text-blue-400' },
                      { label: 'Conversion Lift', value: '~14.7%', sub: 'Industry average', color: 'text-purple-400' },
                    ].map(({ label, value, sub, color }) => (
                      <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-500 text-sm mb-2">{label}</p>
                        <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
                        <p className="text-slate-600 text-xs">{sub}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-white font-bold mb-4">Quick Start</h3>
                    <ol className="space-y-3 text-slate-400 text-sm">
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                        Go to <button onClick={() => setTab('embed')} className="text-emerald-400 underline">Embed Code</button> and paste the script into your website
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                        Configure your widget style in <button onClick={() => setTab('widget')} className="text-emerald-400 underline">Widget Config</button>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                        Send events via the API or use our integrations to automatically show real-time notifications
                      </li>
                    </ol>
                  </div>
                </div>
              )}

              {tab === 'widget' && (
                <div>
                  <h1 className="text-2xl font-bold text-white mb-6">Widget Configurator</h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Notification Types */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                      <h3 className="text-white font-bold mb-4">Notification Types</h3>
                      {[
                        { key: 'purchase', label: '🛒 Purchase notifications' },
                        { key: 'signup', label: '👤 Signup notifications' },
                        { key: 'review', label: '⭐ Review notifications' },
                        { key: 'visitor', label: '👁️ Visitor count' },
                      ].map(({ key, label }) => {
                        const enabled = (config.types || []).includes(key)
                        return (
                          <label key={key} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0 cursor-pointer">
                            <span className="text-slate-300">{label}</span>
                            <button
                              onClick={() => setConfig((c) => ({
                                ...c,
                                types: enabled ? c.types.filter((t: string) => t !== key) : [...(c.types || []), key],
                              }))}
                              className={`w-10 h-6 rounded-full transition-colors relative ${enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                            >
                              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                            </button>
                          </label>
                        )
                      })}
                    </div>

                    {/* Style */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                      <h3 className="text-white font-bold mb-4">Appearance</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="text-slate-400 text-sm block mb-2">Position</label>
                          <select
                            value={config.position as string}
                            onChange={(e) => setConfig((c) => ({ ...c, position: e.target.value }))}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                          >
                            {['bottom-left', 'bottom-right', 'top-left', 'top-right'].map((p) => (
                              <option key={p} value={p}>{p.replace('-', ' ')}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-400 text-sm block mb-2">Style</label>
                          <select
                            value={config.style as string}
                            onChange={(e) => setConfig((c) => ({ ...c, style: e.target.value }))}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2"
                          >
                            {['rounded', 'minimal', 'card'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-400 text-sm block mb-2">
                            Show interval: <span className="text-emerald-400">{(config.interval as number) / 1000}s</span>
                          </label>
                          <input
                            type="range"
                            min={2000}
                            max={30000}
                            step={1000}
                            value={config.interval as number}
                            onChange={(e) => setConfig((c) => ({ ...c, interval: Number(e.target.value) }))}
                            className="w-full accent-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 text-sm block mb-2">
                            Display duration: <span className="text-emerald-400">{(config.duration as number) / 1000}s</span>
                          </label>
                          <input
                            type="range"
                            min={2000}
                            max={10000}
                            step={500}
                            value={config.duration as number}
                            onChange={(e) => setConfig((c) => ({ ...c, duration: Number(e.target.value) }))}
                            className="w-full accent-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 text-sm block mb-2">Accent Color</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={config.primaryColor as string}
                              onChange={(e) => setConfig((c) => ({ ...c, primaryColor: e.target.value }))}
                              className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent"
                            />
                            <span className="text-slate-400 font-mono text-sm">{config.primaryColor as string}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={saveConfig}
                    className="mt-6 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-8 py-3 rounded-xl transition-colors"
                  >
                    Save Configuration
                  </button>
                </div>
              )}

              {tab === 'events' && (
                <div>
                  <h1 className="text-2xl font-bold text-white mb-6">Event Feed</h1>
                  {events.length === 0 ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                      <div className="text-4xl mb-4">📡</div>
                      <p className="text-slate-400">No events yet. Events will appear here once your widget is active and receiving notifications.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {events.map((evt) => (
                        <div key={evt.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
                            evt.type === 'purchase' ? 'bg-emerald-500/20 text-emerald-400' :
                            evt.type === 'signup' ? 'bg-blue-500/20 text-blue-400' :
                            evt.type === 'review' ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-purple-500/20 text-purple-400'
                          }`}>
                            {evt.type === 'purchase' ? '🛒' : evt.type === 'signup' ? '👤' : evt.type === 'review' ? '⭐' : '👁️'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium">
                              {evt.name} {evt.type === 'purchase' ? 'purchased' : evt.type === 'signup' ? 'signed up' : 'left a review'}
                              {evt.product && <span className="text-emerald-400"> · {evt.product}</span>}
                            </p>
                            {evt.location && <p className="text-slate-500 text-xs">{evt.location}</p>}
                          </div>
                          <span className="text-slate-600 text-xs flex-shrink-0">
                            {new Date(evt.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'analytics' && (
                <div>
                  <h1 className="text-2xl font-bold text-white mb-6">Analytics</h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[
                      { label: 'Today', value: '0', icon: '📅' },
                      { label: 'This Week', value: '0', icon: '📆' },
                      { label: 'This Month', value: '0', icon: '🗓️' },
                      { label: 'Click-through Rate', value: '0%', icon: '👆' },
                    ].map(({ label, value, icon }) => (
                      <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="text-2xl mb-2">{icon}</div>
                        <p className="text-3xl font-bold text-white mb-1">{value}</p>
                        <p className="text-slate-500 text-sm">{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
                    <p className="text-slate-400">Analytics data will appear once your widget starts receiving events.</p>
                  </div>
                </div>
              )}

              {tab === 'embed' && (
                <div>
                  <h1 className="text-2xl font-bold text-white mb-2">Embed Code</h1>
                  <p className="text-slate-400 mb-8">Paste this script tag before the closing &lt;/body&gt; tag on your website.</p>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-slate-500 text-sm font-mono">Script Tag</span>
                      <button
                        onClick={copyEmbed}
                        className={`text-sm px-4 py-1.5 rounded-lg font-medium transition-colors ${
                          copied ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {copied ? '✓ Copied!' : 'Copy'}
                      </button>
                    </div>
                    <pre className="text-sm text-slate-300 overflow-x-auto whitespace-pre-wrap break-all font-mono bg-slate-950 p-4 rounded-xl">
{`<script src="${typeof window !== 'undefined' ? window.location.origin : 'https://yourapp.com'}/api/embed/${selectedSite.site_key}/route.js" async></script>`}
                    </pre>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
                    <h3 className="text-white font-bold mb-3">API Key</h3>
                    <code className="text-emerald-400 font-mono bg-slate-950 px-4 py-2 rounded-lg block">
                      {selectedSite.site_key}
                    </code>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-white font-bold mb-3">Send Events via API</h3>
                    <pre className="text-sm text-slate-300 font-mono bg-slate-950 p-4 rounded-xl overflow-x-auto">{`curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'https://yourapp.com'}/api/events \\
  -H "Content-Type: application/json" \\
  -d '{
    "site_key": "${selectedSite.site_key}",
    "type": "purchase",
    "name": "Sarah M.",
    "location": "Austin, TX",
    "product": "Premium Plan"
  }'`}</pre>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
